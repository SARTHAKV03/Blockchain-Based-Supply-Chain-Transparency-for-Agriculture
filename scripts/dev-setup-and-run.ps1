<#
One-click developer setup & run script for AgriChain project (Windows PowerShell).
What it does:
- Verifies Docker is installed and running
- Starts (or creates) a PostgreSQL container named `agrichain-postgres`
- Waits for Postgres to become reachable on localhost:5432
- Copies `backend/.env.example` -> `backend/.env` (if missing) and updates DATABASE_URL
- Runs `npm run prisma:migrate -- --name init` in `backend`
- Opens new PowerShell windows to start: Hardhat node, deploy script, backend dev server, frontend dev server

Usage (from project root):
  powershell -ExecutionPolicy Bypass -File .\scripts\dev-setup-and-run.ps1

Notes:
- Requires Docker Desktop installed and running (WSL2 recommended).
- This script opens new PowerShell windows for long-running services so you can view logs.
- If you prefer not to open windows, remove Start-NewWindow calls and run commands in your preferred terminal multiplexing tool.
#>

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Abort($msg) {
    Write-Host "ERROR: $msg" -ForegroundColor Red
    exit 1
}

Write-Host "Starting AgriChain one-click dev setup..." -ForegroundColor Cyan

# Resolve project root from script location (two levels up: scripts/ -> project root)
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$projectRoot = Split-Path -Parent $scriptDir
Write-Host "Project root: $projectRoot"

# Check Docker CLI
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Abort "Docker CLI not found. Please install Docker Desktop and ensure 'docker' is on PATH. See https://docs.docker.com/desktop/install/windows-install/"
}

# Check docker daemon
try {
    docker info > $null 2>&1
} catch {
    Abort "Docker daemon doesn't seem to be running. Start Docker Desktop and re-run this script."
}

# Start or create Postgres container (ensure data persistence via named volume)
$containerName = 'agrichain-postgres'
$volumeName = 'agrichain_pgdata'
$existing = (docker ps -a --filter "name=$containerName" --format "{{.Names}}") -join "`n"
if ($existing -eq $containerName) {
    # Inspect mounts to see if container already uses a named volume for PG data
    $mountsJson = docker inspect -f '{{json .Mounts}}' $containerName 2>$null
    $usesVolume = $false
    try {
        $mounts = $mountsJson | ConvertFrom-Json
        foreach ($m in $mounts) {
            if ($m.Destination -eq '/var/lib/postgresql/data' -and $m.Name) { $usesVolume = $true; break }
        }
    } catch {
        # ignore parse errors
    }

    if (-not $usesVolume) {
        Write-Host "Existing container $containerName found but it does not use a named volume for data. Recreating with volume $volumeName..." -ForegroundColor Yellow
        try { docker stop $containerName | Out-Null; docker rm $containerName | Out-Null } catch {}
        docker run -d --name $containerName `
          -e POSTGRES_USER=agrichain_user `
          -e POSTGRES_PASSWORD=agrichain_pass `
          -e POSTGRES_DB=agrichain_db `
          -p 5433:5432 `
          -v ${volumeName}:/var/lib/postgresql/data `
          postgres:15 | Out-Null
        Write-Host "Recreated container $containerName with volume $volumeName."
    } else {
        $status = docker inspect -f '{{.State.Status}}' $containerName
        if ($status -ne 'running') {
            Write-Host "Starting existing container $containerName..."
            docker start $containerName | Out-Null
        } else {
            Write-Host "Container $containerName already running and uses named volume $volumeName."
        }
    }
} else {
    Write-Host "Creating and starting container $containerName (postgres:15) with persistent volume $volumeName..."
    docker run -d --name $containerName `
      -e POSTGRES_USER=agrichain_user `
      -e POSTGRES_PASSWORD=agrichain_pass `
      -e POSTGRES_DB=agrichain_db `
      -p 5433:5432 `
      -v ${volumeName}:/var/lib/postgresql/data `
      postgres:15 | Out-Null
}

# Wait for Postgres to accept TCP connections
Write-Host "Waiting for Postgres to accept connections on localhost:5433..."
$maxAttempts = 60
$attempt = 0
while ($attempt -lt $maxAttempts) {
    $res = Test-NetConnection -ComputerName '127.0.0.1' -Port 5433
    if ($res.TcpTestSucceeded) { break }
    Start-Sleep -Seconds 2
    $attempt++
}
if ($attempt -ge $maxAttempts) {
    Abort "Timed out waiting for Postgres to be ready.";
}
Write-Host "Postgres is reachable."

# Prepare backend .env
$backendEnvExample = Join-Path $projectRoot 'backend\.env.example'
$backendEnv = Join-Path $projectRoot 'backend\.env'
if (-not (Test-Path $backendEnv)) {
    if (Test-Path $backendEnvExample) {
        Copy-Item $backendEnvExample $backendEnv -Force
        Write-Host "Copied backend/.env.example -> backend/.env"
    } else {
        New-Item -Path $backendEnv -ItemType File -Force | Out-Null
        Write-Host "Created empty backend/.env (no example found)"
    }
}

# Replace or add DATABASE_URL
$desiredDbUrl = 'DATABASE_URL="postgresql://agrichain_user:agrichain_pass@localhost:5433/agrichain_db?schema=public"'
$content = Get-Content $backendEnv -Raw
if ($content -match '(?m)^DATABASE_URL=') {
    $content = $content -replace '(?m)^DATABASE_URL=.*', $desiredDbUrl
} else {
    $content = $content.TrimEnd() + "`n" + $desiredDbUrl + "`n"
}
Set-Content -Path $backendEnv -Value $content -Encoding UTF8
Write-Host "Updated backend/.env DATABASE_URL=postgresql://agrichain_user:***@localhost:5433/agrichain_db"

# Run Prisma migrations
Write-Host "Running Prisma migrations (this may ask for confirmations)..." -ForegroundColor Yellow
Push-Location (Join-Path $projectRoot 'backend')
try {
    # pass --name init to create initial migration; change if you already have migrations
    npm.cmd run prisma:migrate -- --name init
} catch {
    Write-Host "Prisma migrate failed or was interactive. You can try running 'npm run prisma:migrate' manually in backend folder." -ForegroundColor Red
}
Pop-Location

# Helper to open new PowerShell windows for long-running services
function Start-NewWindow {
    param(
        [string]$WorkDir,
        [string]$Command
    )
    # Build a single -Command string. Use single quotes around the path so embedded spaces are handled.
    $cmd = "Set-Location -Path '$WorkDir'; $Command"
    Start-Process -FilePath 'powershell' -ArgumentList '-NoExit','-Command',$cmd -WindowStyle Normal
}

# Start Hardhat node in a new window, wait for RPC, then deploy and start backend/frontend
Write-Host "Starting Hardhat node in a new PowerShell window..." -ForegroundColor Cyan
Start-NewWindow -WorkDir (Join-Path $projectRoot 'blockchain') -Command 'npm.cmd run node'

# Wait for Hardhat JSON-RPC to be available
Write-Host "Waiting for Hardhat RPC at http://127.0.0.1:8545..." -ForegroundColor Cyan
$maxRpcAttempts = 60
$rpcAttempt = 0
while ($rpcAttempt -lt $maxRpcAttempts) {
    $rpcRes = Test-NetConnection -ComputerName '127.0.0.1' -Port 8545
    if ($rpcRes.TcpTestSucceeded) { break }
    Start-Sleep -Seconds 2
    $rpcAttempt++
}
if ($rpcAttempt -ge $maxRpcAttempts) {
    Write-Host "Hardhat RPC did not become available in time. You can start it manually and re-run deploy." -ForegroundColor Red
} else {
    Write-Host "Hardhat RPC is available. Running deployment script now (this runs in the current terminal)..." -ForegroundColor Green
    Push-Location (Join-Path $projectRoot 'blockchain')
    try {
        npm.cmd run deploy:local
    } catch {
        Write-Host "Deployment script failed. Check blockchain window and deployment output." -ForegroundColor Red
    }
    Pop-Location

    # After deployment, try to read latest deployment file and update backend .env with contract addresses
    $deploymentsDir = Join-Path $projectRoot 'blockchain\deployments'
    $latestFile = Get-ChildItem -Path $deploymentsDir -Filter '*-latest.json' -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($null -ne $latestFile) {
        Write-Host "Found deployment file: $($latestFile.FullName). Updating backend .env with contract addresses..." -ForegroundColor Cyan
        try {
            $deployment = Get-Content $latestFile.FullName -Raw | ConvertFrom-Json
            $prodAddr = $deployment.contracts.AgriChainProduct.address
            $batchAddr = $deployment.contracts.AgriChainBatch.address
            $supplyAddr = $deployment.contracts.AgriChainSupplyChain.address

            $backendEnvPath = Join-Path $projectRoot 'backend\.env'
            $envContent = Get-Content $backendEnvPath -Raw
            $envContent = $envContent -replace 'AGRICHAIN_PRODUCT_ADDRESS=.*','AGRICHAIN_PRODUCT_ADDRESS='+$prodAddr
            $envContent = $envContent -replace 'AGRICHAIN_BATCH_ADDRESS=.*','AGRICHAIN_BATCH_ADDRESS='+$batchAddr
            $envContent = $envContent -replace 'AGRICHAIN_SUPPLY_CHAIN_ADDRESS=.*','AGRICHAIN_SUPPLY_CHAIN_ADDRESS='+$supplyAddr
            Set-Content -Path $backendEnvPath -Value $envContent -Encoding UTF8
            Write-Host "backend/.env updated with deployed contract addresses." -ForegroundColor Green
        } catch {
            Write-Host "Failed to parse deployment file or update backend/.env: $_" -ForegroundColor Yellow
        }
    } else {
        Write-Host "No deployment-*-latest.json found in $deploymentsDir. Skipping backend .env update." -ForegroundColor Yellow
    }

    # Start backend and frontend in new windows
    Write-Host "Starting backend and frontend in new PowerShell windows..." -ForegroundColor Cyan
    Start-NewWindow -WorkDir (Join-Path $projectRoot 'backend') -Command 'npm.cmd run dev'
    Start-NewWindow -WorkDir (Join-Path $projectRoot 'frontend') -Command 'npm.cmd start'

    Write-Host "All done. Node started, deployment attempted, and backend/frontend windows opened." -ForegroundColor Green
}
