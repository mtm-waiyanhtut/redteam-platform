param(
    [switch]$WithCelery,
    [string]$WslDistro = "Ubuntu",
    [string]$HostAddr = "localhost",
    [int]$Port = 8000
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RepoRoot "backend"
Set-Location -Path $BackendDir

# 1. Ensure Redis is running in WSL
Write-Host "[1/3] Checking Redis in WSL ($WslDistro)..." -ForegroundColor Cyan
$ping = $null
try {
    $ping = wsl -d $WslDistro -e redis-cli ping 2>$null
} catch {
    $ping = $null
}

if ($ping -ne "PONG") {
    Write-Host "Starting redis-server in WSL..." -ForegroundColor Yellow
    wsl -d $WslDistro -e sudo service redis-server start
    Start-Sleep -Seconds 1
    $ping = wsl -d $WslDistro -e redis-cli ping 2>$null
    if ($ping -ne "PONG") {
        throw "Redis failed to start in WSL ($WslDistro). Got: '$ping'"
    }
}
Write-Host "Redis is running (PONG)." -ForegroundColor Green

# 2. Verify virtualenv in backend/
$VenvBin = Join-Path $BackendDir ".venv\Scripts"
$uvicorn = Join-Path $VenvBin "uvicorn.exe"
$celery  = Join-Path $VenvBin "celery.exe"
if (-not (Test-Path $uvicorn)) {
    throw "Virtualenv not found at $uvicorn"
}

# 3. Optional Celery worker in a separate window
if ($WithCelery) {
    Write-Host "[2/3] Starting Celery worker..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList @(
        "-NoExit",
        "-Command",
        "Set-Location '$BackendDir'; & '$celery' -A app.workers.celery_app worker --loglevel=info --pool=solo"
    )
} else {
    Write-Host "[2/3] Skipping Celery worker (pass -WithCelery to start it)." -ForegroundColor DarkGray
}

# 4. Start FastAPI (foreground so Ctrl+C stops it cleanly)
Write-Host "[3/3] Starting Uvicorn on http://$HostAddr`:$Port ..." -ForegroundColor Cyan
& $uvicorn app.main:app --reload --host $HostAddr --port $Port
