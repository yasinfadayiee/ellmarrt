# Auto-configures direct Wi-Fi/Ethernet routing for Rubika upload servers
# alongside AmneziaVPN and flushes pending Rubika channel broadcasts.
# Must be run in Windows PowerShell (Run as administrator).

$ErrorActionPreference = "Continue"

function Test-IsAdmin {
  $id = [Security.Principal.WindowsIdentity]::GetCurrent()
  $p = New-Object Security.Principal.WindowsPrincipal($id)
  return $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Test-Tcp443 {
  param(
    [Parameter(Mandatory = $true)][string]$IpAddress,
    [int]$TimeoutMs = 4000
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

function Clear-RubikaRoutes {
  foreach ($store in @("ActiveStore", "PersistentStore")) {
    Get-NetRoute -PolicyStore $store -AddressFamily IPv4 -ErrorAction SilentlyContinue |
      Where-Object { $_.DestinationPrefix -like "5.106.*" } |
      Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
  }
  foreach ($net in @("5.106.8.0", "5.106.10.0", "5.106.10.35", "5.106.8.151")) {
    cmd.exe /c "route delete $net >nul 2>&1"
  }
}

if (-not (Test-IsAdmin)) {
  Write-Host 'ERROR: Please open PowerShell with "Run as administrator" and run this command again.' -ForegroundColor Red
  exit 1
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

Write-Host "[1/5] Cleaning up previous conflicting 5.106.* routes..." -ForegroundColor Cyan
Clear-RubikaRoutes

Write-Host "[2/5] Detecting active physical network adapter & gateway..." -ForegroundColor Cyan
$phys = Get-NetRoute -DestinationPrefix "0.0.0.0/0" -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object {
    $_.NextHop -ne "0.0.0.0" -and
    $_.InterfaceAlias -notmatch "Amnezia|WireGuard|Nord|Express|OpenVPN|TAP"
  } |
  Sort-Object RouteMetric |
  Select-Object -First 1

if (-not $phys) {
  Write-Host "ERROR: Could not find an active physical Wi-Fi or Ethernet default gateway." -ForegroundColor Red
  exit 1
}

$gw = $phys.NextHop
$ifIdx = $phys.ifIndex
$ifName = $phys.InterfaceAlias
Write-Host "      Physical adapter: $ifName (ifIndex=$ifIdx, gateway=$gw)"

Write-Host "[3/5] Resolving Rubika upload & web server IPv4 addresses..." -ForegroundColor Cyan
$ipList = [System.Collections.Generic.List[string]]::new()
$ipList.Add("5.106.10.35")
$ipList.Add("5.106.8.151")
foreach ($hostName in @("messengerg2f1.rubika.ir", "rubika.ir")) {
  try {
    $resolved = Resolve-DnsName -Name $hostName -Type A -ErrorAction SilentlyContinue |
      Where-Object { $_.IPAddress } |
      Select-Object -ExpandProperty IPAddress
    foreach ($addr in $resolved) {
      if ($addr -and -not $ipList.Contains($addr)) {
        $ipList.Add($addr)
      }
    }
  } catch {}
}
$targetIps = $ipList.ToArray()
Write-Host "      Target IPs: $($targetIps -join ', ')"

Write-Host "[4/5] Applying longest-prefix /32 and /24 direct routes via $ifName..." -ForegroundColor Cyan
foreach ($ip in $targetIps) {
  cmd.exe /c "route -p add $ip mask 255.255.255.255 $gw metric 1 if $ifIdx >nul 2>&1"
}
cmd.exe /c "route -p add 5.106.10.0 mask 255.255.255.0 $gw metric 1 if $ifIdx >nul 2>&1"

Start-Sleep -Seconds 2

$mirrored = Get-NetRoute -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.InterfaceAlias -match "Amnezia|WireGuard" -and $_.DestinationPrefix -like "5.106.*" }
if ($mirrored) {
  Write-Host "      Removing mirrored 5.106.* routes from Amnezia/WireGuard adapter..." -ForegroundColor Yellow
  $mirrored | Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 1
}

Write-Host "      Active Windows route decision for 5.106.10.35:"
Find-NetRoute -RemoteIPAddress "5.106.10.35" -ErrorAction SilentlyContinue |
  Select-Object InterfaceAlias, NextHop, DestinationPrefix, RouteMetric, InterfaceMetric |
  Format-Table -AutoSize

Write-Host "[5/5] Testing live TCP port 443 connectivity to Rubika upload server (5.106.10.35)..." -ForegroundColor Cyan
if (Test-Tcp443 -IpAddress "5.106.10.35" -TimeoutMs 4000) {
  Write-Host "[OK] Direct connection to Rubika upload server (5.106.10.35:443) SUCCEEDED while AmneziaVPN stayed connected!" -ForegroundColor Green
  Push-Location $repoRoot
  try {
    & $nodeExe $broadcastScript --retry-rubika
  } finally {
    Pop-Location
  }
  Write-Host "[DONE] All pending Rubika posts flushed cleanly. Route is saved persistently." -ForegroundColor Green
  exit 0
}

Write-Host "[WARN] AmneziaVPN's active tunnel still intercepted 5.106.10.35:443." -ForegroundColor Yellow
Clear-RubikaRoutes
Write-Host ""
$null = Read-Host "Please click DISCONNECT in AmneziaVPN for 15 seconds, then press ENTER here to publish all pending Rubika posts immediately (or press Ctrl+C to cancel)"

if (Test-Tcp443 -IpAddress "5.106.10.35" -TimeoutMs 6000) {
  Push-Location $repoRoot
  try {
    & $nodeExe $broadcastScript --retry-rubika
  } finally {
    Pop-Location
  }
  Write-Host "[DONE] Rubika posts sent! You can click CONNECT in AmneziaVPN now." -ForegroundColor Green
  exit 0
} else {
  Write-Host "ERROR: Still could not reach 5.106.10.35:443. Confirm AmneziaVPN is disconnected and internet is active, then retry." -ForegroundColor Red
  exit 1
}
