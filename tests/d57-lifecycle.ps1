$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot '../local/windows/lifecycle.ps1')
$script:running=$false
$script:listener=$false
$script:started=0
function Get-CimInstance { param($ClassName,$Filter) }
function Get-ScheduledTask { param($TaskName) @{State=$(if($script:running){'Running'}else{'Ready'})} }
function Get-NetTCPConnection { param($LocalPort,$State) if($script:listener){@{LocalPort=8765}} }
function Start-ScheduledTask { param($TaskName) $script:started++;$script:running=$true;$script:listener=$true }
function Stop-ScheduledTask { param($TaskName) $script:running=$false;$script:listener=$false }
function Invoke-RestMethod { param($Uri,$TimeoutSec) @{status='ok';privateMode=$true} }
Start-PM
if (!$script:running -or $script:started -ne 1) { throw 'Start failed' }
$rejected=$false
try { Start-PM } catch { $rejected=$true }
if (!$rejected -or $script:started -ne 1) { throw 'Occupied port not rejected' }
Stop-PM
if ($script:running -or $script:listener) { throw 'Stop failed' }
Start-PM
Stop-PM
Write-Host 'PASS synthetic lifecycle start, occupied port rejection, stop and restart'
