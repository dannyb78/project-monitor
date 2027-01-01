$ErrorActionPreference='Stop'
$original=$env:LOCALAPPDATA
$base=Join-Path ([IO.Path]::GetTempPath()) ('d57-'+[guid]::NewGuid())
$env:LOCALAPPDATA=$base
$root=Join-Path $base 'ProjectMonitor'
$app=Join-Path $root 'managed-app'
$prev=Join-Path $root 'managed-previous'
$stage=Join-Path $root 'managed-stage'
$private=Join-Path $root 'managed-private'
$mockState=@{Starts=0; FailFirst=$false; Running=$true; FailedStarts=0; Now=[datetime]'2027-01-01'}
# Mutate a shared object: nested script invocations have their own script scope.
function Get-Date { $mockState.Now=$mockState.Now.AddSeconds(10); $mockState.Now }
function Start-Sleep { param($Milliseconds) }
function Stop-ScheduledTask { param($TaskName) $mockState.Running=$false }
function Get-CimInstance { param($ClassName,$Filter) }
function Get-ScheduledTask { param($TaskName) @{State=$(if($mockState.Running){'Running'}else{'Ready'})} }
function Get-NetTCPConnection { param($LocalPort,$State) if($mockState.Running){@{LocalPort=8765}} }
function Start-ScheduledTask { param($TaskName) $mockState.Starts++; if ($mockState.FailFirst) { $mockState.FailFirst=$false; $mockState.FailedStarts++; $mockState.Running=$false } else { $mockState.Running=$true } }
function Invoke-RestMethod { param($Uri,$TimeoutSec) if (!$mockState.Running) { throw 'Synthetic startup failure' }; @{status='ok';privateMode=$true} }
function Unregister-ScheduledTask { [CmdletBinding(SupportsShouldProcess)]param($TaskName) $mockState.Running=$false }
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
 $mockState.FailFirst=$true
 $before=$mockState.Starts
 $failed=$false
 try { & (Join-Path $PSScriptRoot '../local/windows/maintain.ps1') -Action Rollback }
 catch { if ($_.Exception.Message -ne 'Avvio candidato fallito: versione precedente ripristinata') { throw }; $failed=$true }
 if (!$failed) { throw 'Failed startup did not propagate rollback error' }
 if (!$mockState.Running) { throw 'Restored application not running' }
 if ($mockState.Starts -ne ($before+2)) { throw "Expected two startup attempts; got $($mockState.Starts-$before)" }
 if ($mockState.FailedStarts -ne 1 -or $mockState.FailFirst) { throw 'Synthetic failure not consumed exactly once' }
 Assert-Version $app 'old'
 Assert-Version $prev 'new'
 if (Test-Path $stage) { throw 'Unexpected staging after automatic rollback' }
 if ((Get-FileHash (Join-Path $private 'sentinel')).Hash -ne $hash) { throw 'Archive modified during automatic rollback' }
 Move-Item -LiteralPath $app -Destination $stage
 & (Join-Path $PSScriptRoot '../local/windows/recover.ps1')
 Assert-Version $app 'new'
 Assert-Version $stage 'old'
 # Recovery deliberately preserves staging; remove only the synthetic fixture.
 Remove-Item -LiteralPath $stage -Recurse -Force
 & (Join-Path $PSScriptRoot '../local/windows/maintain.ps1') -Action Uninstall
 if (Test-Path $app) { throw 'Application not removed' }
 if ((Get-FileHash (Join-Path $private 'sentinel')).Hash -ne $hash) { throw 'Archive modified' }
 Write-Host 'PASS synthetic rollback, failed startup automatic rollback, partial recovery, uninstall and archive preservation'
} finally {
 $env:LOCALAPPDATA=$original
 Remove-Item -LiteralPath $base -Recurse -Force
}
