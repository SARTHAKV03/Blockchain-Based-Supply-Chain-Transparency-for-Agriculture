$ErrorActionPreference = "Stop"

$patterns = @{
  "AWS access key" = "AKIA[0-9A-Z]{16}"
  "Google API key" = "AIza[0-9A-Za-z_-]{35}"
  "Ethereum private key" = "(?i)(PRIVATE_KEY|BLOCKCHAIN_PRIVATE_KEY)\s*=\s*0x[a-f0-9]{64}"
  "Private key block" = "-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----"
}

$files = git ls-files
$findings = @()

foreach ($file in $files) {
  if (-not (Test-Path $file -PathType Leaf)) {
    continue
  }
  $content = Get-Content $file -Raw -ErrorAction SilentlyContinue
  if (-not $content) {
    continue
  }
  foreach ($pattern in $patterns.GetEnumerator()) {
    if ($content -match $pattern.Value) {
      $findings += "$($pattern.Key): $file"
    }
  }
}

if ($findings.Count -gt 0) {
  Write-Host "Potential secrets found:"
  $findings | Sort-Object -Unique | ForEach-Object { Write-Host "  $_" }
  exit 1
}

Write-Host "No known secret patterns found in tracked worktree files."
