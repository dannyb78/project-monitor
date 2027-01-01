$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot '../local/windows/lifecycle.ps1')
$original=$env:LOCALAPPDATA
$base=Join-Path ([IO.Path]::GetTempPath()) ('d57-process-'+[guid]::NewGuid())
$env:LOCALAPPDATA=$base
$entry=Join-Path $base 'ProjectMonitor\managed-app\local\windows\managed.mjs'
$config=Join-Path $base 'ProjectMonitor\managed-private\config.json'
$node=(Get-Command node.exe).Source
$owned=$null; $other=$null
try {
 New-Item -ItemType Directory -Path (Split-Path $entry),(Split-Path $config) -Force | Out-Null
 Set-Content -LiteralPath $entry -Value 'setInterval(()=>{},1000)' -Encoding ASCII
 Set-Content -LiteralPath $config -Value '{}' -Encoding ASCII
 $owned=Start-Process -FilePath $node -ArgumentList ('"'+$entry+'" "'+$config+'"') -PassThru
 $other=Start-Process -FilePath $node -ArgumentList '-e "setInterval(()=>{},1000)"' -PassThru
 Start-Sleep -Seconds 2
 $matches=@(Get-PMProcess)
 if ($matches.Count -ne 1 -or $matches[0].ProcessId -ne $owned.Id) { throw 'Process identity mismatch' }
 Stop-PMProcess -Candidate $matches[0]
 if (!$owned.WaitForExit(10000)) { throw 'Owned process survived' }
 if ($other.HasExited) { throw 'Unrelated process terminated' }
 if (@(Get-PMProcess).Count) { throw 'Owned process still detected' }
 Write-Host 'PASS real Node process identity, selective termination, unrelated process preserved'
} finally {
 foreach ($p in @($owned,$other)) { if ($p) { if (!$p.HasExited) { $p.Kill(); $p.WaitForExit() }; $p.Dispose() } }
 $env:LOCALAPPDATA=$original
 Remove-Item -LiteralPath $base -Recurse -Force
}
