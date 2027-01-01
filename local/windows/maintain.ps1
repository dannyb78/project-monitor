param([Parameter(Mandatory=$true)][ValidateSet('Update','Rollback','Uninstall')][string]$Action,[string]$Source)
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'ProjectMonitor'
$app = Join-Path $root 'managed-app'
$previous = Join-Path $root 'managed-previous'
$stage = Join-Path $root 'managed-stage'
$task = 'ProjectMonitor-Local'
if (!(Test-Path -LiteralPath $app)) { throw 'Installazione assente' }
if (Test-Path -LiteralPath $stage) { throw 'Manutenzione incompleta: recupero manuale richiesto' }
if ($Action -eq 'Update') {
 if (!$Source) { throw 'Sorgente verificata richiesta' }
 if (Test-Path -LiteralPath $previous) { throw 'Rollback precedente presente: conservarlo o archiviarlo esplicitamente' }
 $src = (Resolve-Path -LiteralPath $Source).Path
 foreach ($name in @('index.html','core','ui','adapters','config','projects','local')) {
  if (!(Test-Path -LiteralPath (Join-Path $src $name))) { throw 'Pacchetto incompleto' }
 }
 New-Item -ItemType Directory -Path $stage | Out-Null
 $sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
 & icacls.exe $stage /inheritance:r /grant:r "*${sid}:(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' | Out-Null
 if ($LASTEXITCODE -ne 0) { throw 'ACL non riuscita' }
 foreach ($name in @('index.html','core','ui','adapters','config','projects','local')) {
  Copy-Item -LiteralPath (Join-Path $src $name) -Destination $stage -Recurse
 }
}
if ($Action -eq 'Rollback' -and !(Test-Path -LiteralPath $previous)) { throw 'Versione precedente assente' }
Stop-ScheduledTask -TaskName $task
$deadline = (Get-Date).AddSeconds(20)
while ((Get-ScheduledTask -TaskName $task).State -eq 'Running') {
 if ((Get-Date) -gt $deadline) { throw 'Arresto non confermato' }
 Start-Sleep -Milliseconds 250
}
if ($Action -eq 'Uninstall') {
 Unregister-ScheduledTask -TaskName $task -Confirm:$false
 Remove-Item -LiteralPath $app -Recurse -Force
 Write-Host 'Archivio privato e eventuale rollback conservati.'
 return
}
if ($Action -eq 'Update') {
 Move-Item -LiteralPath $app -Destination $previous
 try { Move-Item -LiteralPath $stage -Destination $app }
 catch { Move-Item -LiteralPath $previous -Destination $app; Start-ScheduledTask -TaskName $task; throw }
} else {
 Move-Item -LiteralPath $app -Destination $stage
 try { Move-Item -LiteralPath $previous -Destination $app }
 catch { Move-Item -LiteralPath $stage -Destination $app; Start-ScheduledTask -TaskName $task; throw }
 Move-Item -LiteralPath $stage -Destination $previous
}
Start-ScheduledTask -TaskName $task
