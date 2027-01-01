$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'lifecycle.ps1')
$root = Join-Path $env:LOCALAPPDATA 'ProjectMonitor/managed-private'
Stop-PM
$path = Join-Path $root 'session-code'
Remove-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
Start-PM
$deadline = (Get-Date).AddSeconds(20)
while (!(Test-Path -LiteralPath $path)) {
 if ((Get-Date) -gt $deadline) { throw 'Codice non disponibile' }
 Start-Sleep -Milliseconds 250
}
$code = Get-Content -LiteralPath $path -Raw
if ($code -notmatch '^[a-f0-9]{64}$') { throw 'Codice non valido' }
Write-Host $code
