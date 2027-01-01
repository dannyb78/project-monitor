function Stop-PM {
 param([string]$Task='ProjectMonitor-Local')
 Stop-ScheduledTask -TaskName $Task -ErrorAction Stop
 $deadline=(Get-Date).AddSeconds(30)
 do {
  $running=(Get-ScheduledTask -TaskName $Task).State -eq 'Running'
  $listener=Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue
  if (!$running -and !$listener) { return }
  Start-Sleep -Milliseconds 250
 } while ((Get-Date) -lt $deadline)
 throw 'Arresto non verificato: nessuna sostituzione consentita'
}
function Start-PM {
 param([string]$Task='ProjectMonitor-Local')
 if (Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue) { throw 'Porta occupata' }
 Start-ScheduledTask -TaskName $Task
 $deadline=(Get-Date).AddSeconds(30)
 do {
  try {
   $h=Invoke-RestMethod -Uri 'http://127.0.0.1:8765/api/health' -TimeoutSec 2
   if ($h.status -eq 'ok' -and $h.privateMode -eq $true -and (Get-ScheduledTask -TaskName $Task).State -eq 'Running') { return }
  } catch {}
  Start-Sleep -Milliseconds 250
 } while ((Get-Date) -lt $deadline)
 throw 'Avvio non verificato'
}
