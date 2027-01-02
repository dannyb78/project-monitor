# Local field test only. Run from a pinned candidate checkout, as the same
# ordinary Windows user who owns the D57 DPAPI credential.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'ProjectMonitor'
$stable = Join-Path $root 'managed-private'
$config = Join-Path $stable 'config.json'
$credential = Join-Path $stable 'home-assistant.dpapi'
$lab = Join-Path $root ('d59-operational-' + [guid]::NewGuid().ToString('N'))
$created = $false
$secure = $null
$ptr = [IntPtr]::Zero
$token = $null
$json = $null
$beforeConfig = $null
$beforeCredential = $null
$phase = 'ORIGINAL-READ'
try {
 $node = (Get-Command node.exe -ErrorAction Stop).Source
 $beforeConfig = (Get-FileHash -LiteralPath $config -Algorithm SHA256).Hash
 $beforeCredential = (Get-FileHash -LiteralPath $credential -Algorithm SHA256).Hash
 $phase = 'LAB-CREATE'
 New-Item -ItemType Directory -Path $lab | Out-Null
 $created = $true
 $phase = 'LAB-ACL'
 $sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
 # Same ordinary-account ACL pattern as D57; never request SACL access.
 & icacls.exe $lab /inheritance:r /grant:r "*${sid}:(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' 2>$null | Out-Null
 if ($LASTEXITCODE -ne 0) { throw 'ACL' }
 $item = Get-Item -LiteralPath $lab
 $acl = Get-Acl -LiteralPath $lab
 if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -or !$acl.AreAccessRulesProtected) { throw 'ACL' }
 $rules = @($acl.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier]))
 foreach ($ace in $rules) {
  if ($ace.AccessControlType -eq 'Allow' -and $ace.IdentityReference.Value -notin @($sid,'S-1-5-18')) { throw 'ACL' }
 }
 $owners = @($rules | Where-Object { $_.AccessControlType -eq 'Allow' -and $_.IdentityReference.Value -eq $sid -and ($_.FileSystemRights -band [Security.AccessControl.FileSystemRights]::FullControl) -eq [Security.AccessControl.FileSystemRights]::FullControl })
 if (!$owners.Count) { throw 'ACL' }
 $phase = 'DPAPI-READ'
 $secure = ConvertTo-SecureString ((Get-Content -LiteralPath $credential -Raw).Trim())
 if (!$secure.Length) { throw 'Credential' }
 $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
 $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 $json = ConvertTo-Json -InputObject $token -Compress
 $token = $null
 [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
 $ptr = [IntPtr]::Zero
 $secure.Dispose()
 $secure = $null
 $phase = 'NODE-OPERATIONAL'
 $json | & $node (Join-Path $PSScriptRoot 'd59-operational.mjs') --private-config $config --isolated-root $lab
 $json = $null
 if ($LASTEXITCODE -ne 0) { throw 'Verifier' }
} catch {
 throw ('FAIL D59 HA/E06 launcher ' + $phase)
} finally {
 $token = $null
 $json = $null
 if ($ptr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
 if ($null -ne $secure) { $secure.Dispose() }
 # Cleanup only the newly created isolated directory, never stable archives.
 if ($created) {
  try {
   Remove-Item -LiteralPath $lab -Recurse -Force
   if (Test-Path -LiteralPath $lab) { throw 'Cleanup' }
  } catch { throw 'FAIL D59 HA/E06 launcher LAB-CLEANUP' }
 }
 if ($null -ne $beforeConfig -and $null -ne $beforeCredential) {
  try {
   if ((Get-FileHash -LiteralPath $config -Algorithm SHA256).Hash -cne $beforeConfig -or
       (Get-FileHash -LiteralPath $credential -Algorithm SHA256).Hash -cne $beforeCredential) { throw 'Originals' }
  } catch { throw 'FAIL D59 HA/E06 launcher ORIGINAL-INTEGRITY' }
 }
}
Write-Host 'PASS D59 HA/E06 launcher: original config and DPAPI unchanged, isolated archive removed'
