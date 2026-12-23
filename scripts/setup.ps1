$ErrorActionPreference = "Stop"

Write-Host "Creating Python virtual environment in backend\.venv..."
python -m venv backend\.venv

Write-Host "Upgrading pip and installing backend dependencies..."
.\backend\.venv\Scripts\python.exe -m pip install --upgrade pip
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt -r backend\requirements-dev.txt

if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "Created backend\.env from backend\.env.example"
}

if (-not (Test-Path "frontend\.env")) {
    Copy-Item "frontend\.env.example" "frontend\.env"
    Write-Host "Created frontend\.env from frontend\.env.example"
}

Write-Host "Done. Activate with: .\backend\.venv\Scripts\Activate.ps1"