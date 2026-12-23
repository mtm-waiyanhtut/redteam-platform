# Configuration Reference

## Overview

Application settings are loaded from `backend/.env` and process environment variables via `pydantic-settings` (`backend/app/core/config.py`). Process environment variables take precedence over `.env`. Unknown keys are ignored (`extra="ignore"`).

---

## Core Settings

### `app_env`

- **Type:** `str`
- **Default:** `"dev"`
- **Allowed values:** `"dev"`, `"staging"`, `"production"`
- **Behavior:** Sets the active runtime environment label used for logging context and environment-gated safety checks.

### `allowed_hosts`

- **Type:** `list[str]` (JSON array in `.env`)
- **Default:** `["127.0.0.1", "localhost"]`
- **Example:** `ALLOWED_HOSTS=["127.0.0.1","localhost","juice.local"]`
- **Behavior:** Exact hostname allowlist enforced by `resolve_and_pin_target()` prior to DNS resolution and scanner execution. Any target whose hostname is not present (case-insensitive match) is rejected before a request is issued. Wildcards are not supported.

### `allow_active_on_prod`

- **Type:** `bool`
- **Default:** `false`
- **Allowed values:** `true`, `false`
- **Behavior:** Global safeguard controlling whether active scans may execute against targets marked `environment="production"`. Even when set to `true`, individual active-scan requests must also explicitly pass `approve_production_active=true` to proceed.

---

## OWASP ZAP Integration

### `zap_base_url`

- **Type:** `str`
- **Default:** `"http://127.0.0.1:8090"`
- **Allowed values:** Any reachable `http://` or `https://` base URL including host and port.
- **Behavior:** Base address of the running OWASP ZAP daemon REST API. Trailing slashes are normalized automatically.

### `zap_api_key`

- **Type:** `str`
- **Default:** `""`
- **Allowed values:** ZAP API key string, or empty string `""` when API key authentication is disabled.
- **Behavior:** Attached as the `apikey` query parameter on outbound ZAP API requests when non-empty.

---

## Nuclei Integration

### `nuclei_bin`

- **Type:** `str`
- **Default:** `"nuclei"`
- **Allowed values:** Executable name resolvable on `PATH` (e.g. `"nuclei"`) or an absolute filesystem path (e.g. `C:\tools\nuclei.exe`, `/usr/local/bin/nuclei`).
- **Behavior:** Binary invoked via `asyncio.create_subprocess_exec` for Nuclei scans. Runs with `-jsonl`, `-silent`, and `-rl 20`; passive mode (`active_mode=false`) restricts severity via `-s info,low`.

---

## Example `backend/.env`

```env
APP_ENV=dev
ALLOWED_HOSTS=["127.0.0.1","localhost"]
ZAP_BASE_URL=http://127.0.0.1:8090
ZAP_API_KEY=
NUCLEI_BIN=nuclei
ALLOW_ACTIVE_ON_PROD=false
```
