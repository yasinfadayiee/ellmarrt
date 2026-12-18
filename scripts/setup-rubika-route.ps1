# Flushes pending Rubika channel broadcasts once AmneziaVPN is disconnected.
# Works in both standard and Administrator PowerShell 5.1.

$ErrorActionPreference = "Continue"

function Test-Tcp443 {
  param(
    [Parameter(Mandatory = $true)][string]$IpAddress,
    [int]$TimeoutMs = 3500
  )
  $client = New-Object System.Net.Sockets.TcpClient
  try {
    $iar = $client.BeginConnect($IpAddress, 443, $null, $null)
    $ok = $iar.AsyncWaitHandle.WaitOne($TimeoutMs, $false)
    if (-not $ok) { return $false }
    $client.EndConnect($iar)
    return $true
  } catch {
    return $false
  } finally {
    $client.Close()
  }
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$nodeExe = "C:\Program Files\nodejs\node.exe"
if (-not (Test-Path $nodeExe)) {
  $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    Write-Host "ERROR: Node.js executable not found." -ForegroundColor Red
    exit 1
  }
  $nodeExe = $nodeCmd.Source
}
$broadcastScript = Join-Path $repoRoot "scripts\channel-broadcast.js"

Write-Host "[1/3] Checking direct TCP 443 reachability to Rubika upload server (5.106.10.35)..." -ForegroundColor Cyan
while (-not (Test-Tcp443 -IpAddress "5.106.10.35" -TimeoutMs 3500)) {
  Write-Host ""
  Write-Host "AmneziaVPN is currently active and blocking Rubika's upload server (5.106.10.35:443)." -ForegroundColor Yellow
  Write-Host "Please click DISCONNECT in AmneziaVPN, wait 3 seconds, then press ENTER here (or Ctrl+C to cancel)..." -ForegroundColor Yellow
  $null = Read-Host
}

Write-Host "[2/3] Direct TCP 443 connected! Running quick TLS/HTTP probe to messengerg2f1.rubika.ir..." -ForegroundColor Cyan
& curl.exe -4 -sS -o NUL -w "TLS/HTTP check: http_code=%{http_code} time_connect=%{time_connect}s time_appconnect=%{time_appconnect}s`n" --max-time 10 https://messengerg2f1.rubika.ir/

Write-Host "[3/3] Publishing all pending Rubika posts (--retry-rubika)..." -ForegroundColor Cyan
Push-Location $repoRoot
try {
  & $nodeExe $broadcastScript --retry-rubika
  $rc = $LASTEXITCODE
} finally {
  Pop-Location
}

if ($rc -eq 0) {
  Write-Host "[DONE] All pending Rubika posts delivered! You can click CONNECT in AmneziaVPN now." -ForegroundColor Green
  exit 0
} else {
  Write-Host "[ERROR] Rubika upload failed (exit code $rc). Please screenshot this output and share it." -ForegroundColor Red
  exit $rc
}
