param([Parameter(Mandatory=$true)][string]$PrivateRoot,[Parameter(Mandatory=$true)][string]$Node)
$ErrorActionPreference = 'Stop'
$phase = 'lettura configurazione'
try {
 $cfg = Get-Content -LiteralPath (Join-Path $PrivateRoot 'config.json') -Raw | ConvertFrom-Json
 $phase = 'decodifica credenziali'
 $tokens = @{}
 foreach ($p in $cfg.projects) {
  if ($p.projectId -notmatch '^[a-z0-9][a-z0-9-]*$') { throw 'Invalid ID' }
  $secure = ConvertTo-SecureString ((Get-Content -LiteralPath (Join-Path $PrivateRoot ($p.projectId + '.dpapi')) -Raw).Trim())
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $tokens[$p.projectId] = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); $secure.Dispose() }
 }
 $json = ConvertTo-Json -InputObject $tokens -Compress
 $tokens.Clear()
 $phase = 'avvio Node'
 $json | & $Node (Join-Path $PSScriptRoot 'managed.mjs') (Join-Path $PrivateRoot 'config.json')
 exit $LASTEXITCODE
} catch { Write-Error "Avvio gestito non riuscito nella fase: $phase"; exit 1 }
