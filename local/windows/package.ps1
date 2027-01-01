param([Parameter(Mandatory=$true)][string]$Revision,[Parameter(Mandatory=$true)][string]$Output)
$ErrorActionPreference='Stop'
if ($Revision -notmatch '^[a-f0-9]{40}$') { throw 'SHA completo richiesto' }
if (Test-Path -LiteralPath $Output) { throw 'Output esistente' }
$source=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
& git -C $source archive --format=zip --output=$Output $Revision index.html core ui adapters config projects local
if ($LASTEXITCODE -ne 0) { throw 'Pacchetto non riuscito' }
Get-FileHash -LiteralPath $Output -Algorithm SHA256
