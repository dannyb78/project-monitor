$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'ProjectMonitor/managed-private'
# Restart invalidates old browser sessions and creates a fresh five-minute code.
Stop-ScheduledTask -TaskName 'ProjectMonitor-Local'
$deadline = (Get-Date).AddSeconds(20)
while ((Get-ScheduledTask -TaskName 'ProjectMonitor-Local').State -eq 'Running') {
 if ((Get-Date) -gt $deadline) { throw 'Arresto non confermato' }
 Start-Sleep -Milliseconds 250
}
$path = Join-Path $root 'session-code'
Remove-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
Start-ScheduledTask -TaskName 'ProjectMonitor-Local'
$deadline = (Get-Date).AddSeconds(20)
while (!(Test-Path -LiteralPath $path)) {
 if ((Get-Date) -gt $deadline) { throw 'Codice non disponibile' }
 Start-Sleep -Milliseconds 250
}
$code = Get-Content -LiteralPath $path -Raw
if ($code -notmatch '^[a-f0-9]{64}$') { throw 'Codice non valido' }
Write-Host $code
