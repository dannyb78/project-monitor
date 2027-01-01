$ErrorActionPreference='Stop'
$original=$env:LOCALAPPDATA
$base=Join-Path ([IO.Path]::GetTempPath()) ('d57-reinstall-'+[guid]::NewGuid())
$env:LOCALAPPDATA=$base
$root=Join-Path $base 'ProjectMonitor'
$private=Join-Path $root 'managed-private'
$previous=Join-Path $root 'managed-previous'
$state=@{Registered=$false;Running=$false}
function Get-ScheduledTask { param($TaskName) if($state.Registered){@{State=$(if($state.Running){'Running'}else{'Ready'})}} }
function Get-NetTCPConnection { param($LocalPort,$State) }
function New-ScheduledTaskAction { param($Execute,$Argument) @{} }
function New-ScheduledTaskTrigger { param([switch]$AtLogOn,$User) @{} }
function New-ScheduledTaskPrincipal { param($UserId,$LogonType,$RunLevel) @{} }
function New-ScheduledTaskSettingsSet { param($ExecutionTimeLimit,$MultipleInstances,[switch]$AllowStartIfOnBatteries,[switch]$DontStopIfGoingOnBatteries) @{} }
function Register-ScheduledTask { param($TaskName,$Action,$Trigger,$Principal,$Settings) $state.Registered=$true }
function Start-ScheduledTask { param($TaskName) $state.Running=$true }
function Invoke-RestMethod { param($Uri,$TimeoutSec) @{status='ok';privateMode=$true} }
function Read-Host { throw 'Unexpected credential prompt' }
try {
 New-Item -ItemType Directory -Path $private,$previous -Force | Out-Null
 $sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
 & icacls.exe $private /inheritance:r /grant:r "*${sid}:(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' | Out-Null
 if ($LASTEXITCODE) { throw 'Fixture ACL failed' }
 # Remove explicit grants as well as inherited grants in the synthetic fixture.
 $acl=Get-Acl -LiteralPath $private
 $acl.SetAccessRuleProtection($true,$false)
 foreach ($ace in @($acl.Access)) { $acl.RemoveAccessRuleSpecific($ace) }
 foreach ($identity in @($sid,'S-1-5-18')) {
  $rule=New-Object System.Security.AccessControl.FileSystemAccessRule -ArgumentList ([Security.Principal.SecurityIdentifier]::new($identity)), 'FullControl','ContainerInherit,ObjectInherit','None','Allow'
  $acl.AddAccessRule($rule)
 }
 Set-Acl -LiteralPath $private -AclObject $acl
 Set-Content (Join-Path $private 'config.json') '{"schemaVersion":1,"projects":[{"projectId":"synthetic"}]}' -Encoding ASCII
 $s=ConvertTo-SecureString 'synthetic-only' -AsPlainText -Force
 try { ConvertFrom-SecureString $s | Set-Content (Join-Path $private 'synthetic.dpapi') -Encoding ASCII } finally { $s.Dispose() }
 Set-Content (Join-Path $private 'cache') 'preserve'
 Set-Content (Join-Path $previous 'version') 'preserve previous'
 $before=@(Get-ChildItem $private,$previous -File -Recurse | Get-FileHash)
 & (Join-Path $PSScriptRoot '../local/windows/install.ps1') -ReusePrivate
 if (!$state.Running -or !(Test-Path (Join-Path $root 'managed-app/index.html'))) { throw 'Reinstall failed' }
 $after=@(Get-ChildItem $private,$previous -File -Recurse | Get-FileHash)
 if (Compare-Object $before $after -Property Path,Hash) { throw 'Archive changed' }
 Write-Host 'PASS reinstall with existing DPAPI archive, cache and previous version preserved'
} finally {
 $env:LOCALAPPDATA=$original
 Remove-Item -LiteralPath $base -Recurse -Force
}
