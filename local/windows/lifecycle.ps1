function Get-PMProcess {
 $root=Join-Path $env:LOCALAPPDATA 'ProjectMonitor'
 $entry=Join-Path $root 'managed-app\local\windows\managed.mjs'
 $config=Join-Path $root 'managed-private\config.json'
 $node=(Get-Command node.exe -ErrorAction Stop).Source
 $sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
 # Node is launched with exactly two arguments; accept Windows quoting only.
 $arg = { param($p) '(?:"'+[regex]::Escape($p)+'"|'+[regex]::Escape($p)+')' }
 $pattern='^'+(& $arg $node)+'\s+'+(& $arg $entry)+'\s+'+(& $arg $config)+'\s*$'
 foreach ($p in Get-CimInstance Win32_Process -Filter "Name='node.exe'") {
  if ($p.ExecutablePath -ne $node -or $p.CommandLine -notmatch $pattern) { continue }
  $owner=Invoke-CimMethod -InputObject $p -MethodName GetOwnerSid -ErrorAction Stop
  if ($owner.ReturnValue -ne 0 -or $owner.Sid -ne $sid) { continue }
  $p
 }
}
function Stop-PMProcess {
 param($Candidate)
 # Hold a process handle and compare creation time before killing, to reject PID reuse.
 $process=Get-Process -Id $Candidate.ProcessId -ErrorAction SilentlyContinue
 if (!$process) { return }
 try {
  $null=$process.Handle
  if ($process.HasExited) { return }
  if ([math]::Abs(($process.StartTime.ToUniversalTime()-$Candidate.CreationDate.ToUniversalTime()).TotalMilliseconds) -gt 2) { throw 'Identita processo cambiata' }
  $current=@(Get-PMProcess | Where-Object { $_.ProcessId -eq $Candidate.ProcessId -and $_.CreationDate -eq $Candidate.CreationDate })
  if ($current.Count -ne 1) { throw 'Identita processo non verificata' }
  $process.Kill()
  if (!$process.WaitForExit(10000)) { throw 'Processo Node non terminato' }
 } finally { $process.Dispose() }
}
function Stop-PM {
 param([string]$Task='ProjectMonitor-Local')
 Stop-ScheduledTask -TaskName $Task -ErrorAction Stop
 $deadline=(Get-Date).AddSeconds(30)
 do {
  $running=(Get-ScheduledTask -TaskName $Task).State -eq 'Running'
  $listener=Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue
  if (!$running) {
   foreach ($candidate in @(Get-PMProcess)) { Stop-PMProcess -Candidate $candidate }
   $listener=Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue
   if (!$listener -and !@(Get-PMProcess).Count) { return }
  }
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
