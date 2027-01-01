# Run from a verified external checkout, never from a directory being moved.
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'lifecycle.ps1')
$root=Join-Path $env:LOCALAPPDATA 'ProjectMonitor'
$app=Join-Path $root 'managed-app'
$prev=Join-Path $root 'managed-previous'
$stage=Join-Path $root 'managed-stage'
if (!(Test-Path -LiteralPath $stage)) { throw 'Nessuno staging da recuperare' }
if (!(Get-ScheduledTask -TaskName 'ProjectMonitor-Local' -ErrorAction SilentlyContinue)) { throw 'Task assente: recupero manuale' }
Stop-PM
if (!(Test-Path -LiteralPath $app) -and (Test-Path -LiteralPath $prev)) {
 Move-Item -LiteralPath $prev -Destination $app
}
if (!(Test-Path -LiteralPath $app)) { throw 'Versione attiva non identificabile' }
Start-PM
Write-Host 'Versione attiva avviata; staging conservato per verifica manuale.'
