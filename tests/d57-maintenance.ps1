$ErrorActionPreference='Stop'
$original=$env:LOCALAPPDATA
$base=Join-Path ([IO.Path]::GetTempPath()) ('d57-'+[guid]::NewGuid())
$env:LOCALAPPDATA=$base
$root=Join-Path $base 'ProjectMonitor'
$app=Join-Path $root 'managed-app'
$prev=Join-Path $root 'managed-previous'
$stage=Join-Path $root 'managed-stage'
$private=Join-Path $root 'managed-private'
$script:starts=0
$script:failFirst=$false
$script:running=$true
function Stop-ScheduledTask { param($TaskName) $script:running=$false }
function Get-ScheduledTask { param($TaskName) @{State=$(if($script:running){'Running'}else{'Ready'})} }
function Get-NetTCPConnection { param($LocalPort,$State) if($script:running){@{LocalPort=8765}} }
function Start-ScheduledTask { param($TaskName) $script:starts++;$script:running=$true }
function Invoke-RestMethod { param($Uri,$TimeoutSec) @{status='ok';privateMode=$true} }
function Unregister-ScheduledTask { [CmdletBinding(SupportsShouldProcess)]param($TaskName) $script:running=$false }
function Assert-Version($path,$value) { if ((Get-Content (Join-Path $path 'version') -Raw).Trim() -ne $value) { throw 'Version mismatch' } }
try {
 New-Item -ItemType Directory -Path $app,$prev,$private -Force | Out-Null
 Set-Content (Join-Path $app 'version') 'new'
 Set-Content (Join-Path $prev 'version') 'old'
 Set-Content (Join-Path $private 'sentinel') 'synthetic archive'
 $hash=(Get-FileHash (Join-Path $private 'sentinel')).Hash
 & (Join-Path $PSScriptRoot '../local/windows/maintain.ps1') -Action Rollback
 Assert-Version $app 'old'
 Assert-Version $prev 'new'
 Move-Item -LiteralPath $app -Destination $stage
 & (Join-Path $PSScriptRoot '../local/windows/recover.ps1')
 Assert-Version $app 'new'
 Assert-Version $stage 'old'
 # Recovery deliberately preserves staging; remove only the synthetic fixture.
 Remove-Item -LiteralPath $stage -Recurse -Force
 & (Join-Path $PSScriptRoot '../local/windows/maintain.ps1') -Action Uninstall
 if (Test-Path $app) { throw 'Application not removed' }
 if ((Get-FileHash (Join-Path $private 'sentinel')).Hash -ne $hash) { throw 'Archive modified' }
 Write-Host 'PASS synthetic rollback, partial recovery, uninstall and archive preservation'
} finally {
 $env:LOCALAPPDATA=$original
 Remove-Item -LiteralPath $base -Recurse -Force
}
