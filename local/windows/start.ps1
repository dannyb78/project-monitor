param([Parameter(Mandatory=$true)][string]$PrivateRoot,[Parameter(Mandatory=$true)][string]$Node)
$ErrorActionPreference = 'Stop'
try {
 $cfg = Get-Content -LiteralPath (Join-Path $PrivateRoot 'config.json') -Raw | ConvertFrom-Json
 $tokens = @{}
 foreach ($p in $cfg.projects) {
  if ($p.projectId -notmatch '^[a-z0-9][a-z0-9-]*$') { throw 'Invalid ID' }
  $secure = Get-Content -LiteralPath (Join-Path $PrivateRoot ($p.projectId + '.dpapi')) -Raw | ConvertTo-SecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $tokens[$p.projectId] = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); $secure.Dispose() }
 }
 $json = ConvertTo-Json -InputObject $tokens -Compress
 $tokens.Clear()
 $json | & $Node (Join-Path $PSScriptRoot 'managed.mjs') (Join-Path $PrivateRoot 'config.json')
 exit $LASTEXITCODE
} catch { Write-Error 'Avvio gestito non riuscito'; exit 1 }
