[CmdletBinding(DefaultParameterSetName='New')]
param([Parameter(Mandatory=$true,ParameterSetName='New')][string]$ConfigPath,[Parameter(Mandatory=$true,ParameterSetName='Reuse')][switch]$ReusePrivate)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'lifecycle.ps1')
$root = Join-Path $env:LOCALAPPDATA 'ProjectMonitor'
$private = Join-Path $root 'managed-private'
$app = Join-Path $root 'managed-app'
$node = (Get-Command node.exe -ErrorAction Stop).Source
$source = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
if (Test-Path $app) { throw 'Installazione esistente: usare procedura aggiornamento' }
if ($ReusePrivate) {
 if (!(Test-Path -LiteralPath $private -PathType Container)) { throw 'Archivio assente' }
 $ConfigPath=Join-Path $private 'config.json'
} elseif (Test-Path $private) { throw 'Archivio esistente: non sovrascrivere' }
if (Get-ScheduledTask -TaskName 'ProjectMonitor-Local' -ErrorAction SilentlyContinue) { throw 'Attivita esistente' }
$cfg = Get-Content -LiteralPath $ConfigPath -Raw | ConvertFrom-Json
if ($cfg.schemaVersion -ne 1 -or !$cfg.projects) { throw 'Configurazione non valida' }
foreach ($p in $cfg.projects) { if ($p.projectId -notmatch '^[a-z0-9][a-z0-9-]*$') { throw 'ID non valido' } }
if ($ReusePrivate) {
 $sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
 foreach ($item in @((Get-Item -LiteralPath $private)) + @(Get-ChildItem -LiteralPath $private -Recurse -Force)) {
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Archivio con collegamenti non consentiti' }
  foreach ($ace in (Get-Acl -LiteralPath $item.FullName).Access) {
   if ($ace.AccessControlType -eq 'Allow' -and $ace.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value -notin @($sid,'S-1-5-18')) { throw 'ACL archivio non consentita' }
  }
 }
 foreach ($p in $cfg.projects) {
  $secret=ConvertTo-SecureString ((Get-Content -LiteralPath (Join-Path $private ($p.projectId+'.dpapi')) -Raw).Trim())
  try { if (!$secret.Length) { throw 'Credenziale vuota' } } finally { $secret.Dispose() }
 }
}
if (Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue) { throw 'Porta occupata' }
$phase = 'preparazione directory'
try {
New-Item -ItemType Directory -Path $app -Force | Out-Null
if (!$ReusePrivate) { New-Item -ItemType Directory -Path $private -Force | Out-Null }
$sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$dirs=@($app)
if (!$ReusePrivate) { $dirs+= $private }
foreach ($dir in $dirs) {
 & icacls.exe $dir /inheritance:r /grant:r "*${sid}:(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' | Out-Null
 if ($LASTEXITCODE -ne 0) { throw 'Protezione directory non riuscita' }
}
foreach ($name in @('index.html','core','ui','adapters','config','projects','local')) {
 Copy-Item -LiteralPath (Join-Path $source $name) -Destination $app -Recurse
}
if (!$ReusePrivate) {
Copy-Item -LiteralPath $ConfigPath -Destination (Join-Path $private 'config.json')
$phase = 'protezione credenziali'
foreach ($p in $cfg.projects) {
 $secret = Read-Host ('Token GitHub per '+$p.projectId) -AsSecureString
 try { $secret | ConvertFrom-SecureString | Set-Content -LiteralPath (Join-Path $private ($p.projectId+'.dpapi')) -Encoding ASCII -NoNewline }
 finally { $secret.Dispose() }
}
}
$ps = Join-Path $env:SystemRoot 'System32/WindowsPowerShell/v1.0/powershell.exe'
$arguments = '-NoProfile -NonInteractive -File "'+(Join-Path $app 'local/windows/start.ps1')+'" -PrivateRoot "'+$private+'" -Node "'+$node+'"'
$action = New-ScheduledTaskAction -Execute $ps -Argument $arguments
$user = [Security.Principal.WindowsIdentity]::GetCurrent().Name
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $user
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$phase = 'registrazione task'
Register-ScheduledTask -TaskName 'ProjectMonitor-Local' -Action $action -Trigger $trigger -Principal $principal -Settings $settings | Out-Null
$phase = 'avvio e controllo salute'
Start-PM
} catch {
 if (Get-ScheduledTask -TaskName 'ProjectMonitor-Local' -ErrorAction SilentlyContinue) { Stop-PM }
 Unregister-ScheduledTask -TaskName 'ProjectMonitor-Local' -Confirm:$false -ErrorAction SilentlyContinue
 Remove-Item -LiteralPath $app -Recurse -Force -ErrorAction SilentlyContinue
 # Preserve private files for explicit recovery; never erase credentials implicitly.
 throw "Installazione incompleta nella fase: $phase. Consultare recupero D57"
}
