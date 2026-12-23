# Redteam Platform (Phase 1 Local Setup)

## 1. WSL2 Mirrored Networking & Redis

Create `%USERPROFILE%\.wslconfig` (`C:\Users\username\.wslconfig`):

```ini
[wsl2]
networkingMode=mirrored
```

Restart WSL and start Redis:

```cmd
wsl --shutdown
wsl -d Ubuntu -e sudo service redis-server start
wsl -d Ubuntu -e redis-cli ping

```

If Windows still cannot reach `127.0.0.1:6379` (WSL2 NAT fallback), bind Redis in WSL to its IPv4 address (`hostname -I`) and update `REDIS_URL`, `CELERY_BROKER_URL`, and `CELERY_RESULT_BACKEND` in `backend\.env`.

## 2. Environment

Configure `backend\.env` (PostgreSQL `redteam_platform`, Redis, ZAP on `8090`, Nuclei).

## 3. Database Migrations (Alembic)

From `backend/` with `.venv` active:

```powershell
alembic current
alembic heads

# Existing revision:
alembic upgrade head

# First-time setup (if uninitialized):
alembic init alembic
alembic revision --autogenerate -m "phase1 initial schema"
alembic upgrade head

```

## 4. Run Backend

Activate `.venv` and launch via the PowerShell script:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
& "C:\Security Lab\Projects\redteam-platform\backend\.venv\Scripts\Activate.ps1"
& "C:\Security Lab\Projects\redteam-platform\scripts\start-dev.ps1"

```

Include Celery worker:

```powershell
& "C:\Security Lab\Projects\redteam-platform\scripts\start-dev.ps1" -WithCelery

```
