$ErrorActionPreference = "Stop"

# 1. Check for Python (supports `python` or Windows `py -3` launcher)
$pythonCmd = $null
if (Get-Command python -ErrorAction SilentlyContinue) {
    $pythonCmd = @("python")
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    $pythonCmd = @("py", "-3")
} else {
    throw "Python was not found in PATH. Install Python 3 and re-run this script."
}

$venvDir = "backend\.venv"
$venvPython = Join-Path $venvDir "Scripts\python.exe"

# 2. Create virtual environment only if it does not already exist
if (-not (Test-Path $venvPython)) {
    Write-Host "Creating Python virtual environment in $venvDir..."
    if ($pythonCmd.Length -gt 1) {
        & $pythonCmd[0] $pythonCmd[1..($pythonCmd.Length - 1)] -m venv $venvDir
    } else {
        & $pythonCmd[0] -m venv $venvDir
    }
} else {
    Write-Host "Virtual environment already exists at $venvDir. Skipping creation."
}

# 3. Upgrade pip and install backend dependencies
Write-Host "Upgrading pip and installing backend dependencies..."
& $venvPython -m pip install --upgrade pip
& $venvPython -m pip install -r backend\requirements.txt

# 4. Copy backend .env if missing
if (-not (Test-Path "backend\.env")) {
    if (Test-Path "backend\.env.example") {
        Copy-Item "backend\.env.example" "backend\.env"
        Write-Host "Created backend\.env from backend\.env.example"
    } else {
        Write-Warning "backend\.env.example not found; skipped creating backend\.env"
    }
}

# 5. Copy frontend .env if missing
if (-not (Test-Path "frontend\.env")) {
    if (Test-Path "frontend\.env.example") {
        Copy-Item "frontend\.env.example" "frontend\.env"
        Write-Host "Created frontend\.env from frontend\.env.example"
    } else {
        Write-Warning "frontend\.env.example not found; skipped creating frontend\.env"
    }
}

# 6. Install frontend dependencies (prefers npm ci when lockfile + node_modules state fits)
if (Test-Path "frontend\package.json") {
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        throw "npm was not found in PATH. Install Node.js/npm and re-run this script."
    }

    Push-Location "frontend"
    try {
        if ((Test-Path "package-lock.json") -and (-not (Test-Path "node_modules"))) {
            Write-Host "Installing frontend dependencies with npm ci..."
            npm ci
        } elseif (-not (Test-Path "node_modules")) {
            Write-Host "Installing frontend dependencies with npm install..."
            npm install
        } else {
            Write-Host "frontend\node_modules already exists. Skipping npm install (run 'npm ci' manually to force a clean sync)."
        }
    } finally {
        Pop-Location
    }
}

Write-Host "Done. Activate with: .\backend\.venv\Scripts\Activate.ps1"
