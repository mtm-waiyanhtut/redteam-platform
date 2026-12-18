# DVWA Authenticated Scan Notes — Wapiti 3.3.7

## Overview

- **Target:** `http://127.0.0.1:8081/dvwa/` (local XAMPP, security level: `low`)
- **Scanner:** Wapiti `3.3.7` (Python `venv` at `C:\Security Lab\tools\.venv`)
- **Date:** 2026-12-18
- **Scope:** `--scope folder` (authenticated session via cookie header)
- **URLs & Forms Discovered:** `72`
- **HTML Report:** `C:\Security Lab\reports\dvwa-wapiti.html\127.0.0.1_8081_12182026_0419.html`
- **Scan State DB:** `C:\Users\Wai Yan Htut\.wapiti\scans\127.0.0.1_8081_folder_e6c8e269.db`
- **Report Note:** The HTML snippet inspected contained unrendered Mako template syntax (`${...}` / `% for`) rather than populated scan results, so findings below come from the confirmed console output.

---

## Why This Setup

- **Native Windows `venv`:** Wapiti is pure Python, so running it in `C:\Security Lab\tools\.venv` avoids WSL networking friction and keeps dependencies isolated from system Python and project repos.
- **Pre-authenticated Cookie Header (`-H`):** DVWA's `login.php` uses an anti-CSRF `user_token`. Reusing an active browser session (`PHPSESSID` + `security=low`) ensures Wapiti reaches `/vulnerabilities/` routes reliably.
- **Route Exclusions (`-x`):** Excluding `logout.php`, `setup.php`, and `security.php` prevents the crawler from terminating its own session, resetting the database, or altering the difficulty level mid-scan.
- **Consistent Host (`127.0.0.1`):** Matching the cookie domain to the target URL avoids silent redirects back to `login.php`.

---

## Command Used

```powershell
.\.venv\Scripts\activate
New-Item -ItemType Directory -Force -Path "C:\Security Lab\reports" | Out-Null

wapiti -u "http://127.0.0.1:8081/dvwa/" `
  --scope folder `
  -H "Cookie: PHPSESSID=<SESSION_ID>; security=low" `
  -x "http://127.0.0.1:8081/dvwa/logout.php" `
  -x "http://127.0.0.1:8081/dvwa/setup.php" `
  -x "http://127.0.0.1:8081/dvwa/security.php" `
  -f html `
  -o "C:\Security Lab\reports\dvwa-wapiti.html"
```

> **Note:** Wapiti treats `-o` as an output **directory** for HTML reports, saving the actual file inside it with a timestamped name.

---

## Findings Summary (from Console Log)

| Category                            | Module     | Path / Endpoint                                       | Details                                                                                                                                                         |
| :---------------------------------- | :--------- | :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Open Redirect**                   | `redirect` | `/dvwa/vulnerabilities/open_redirect/source/low.php`  | Accepted `https://openbugbounty.org/` and `//openbugbounty.org/` via `redirect` query parameter                                                                 |
| **PHP Evaluation / File Inclusion** | `exec`     | `/dvwa/vulnerabilities/fi/`                           | Flagged `page` parameter using `data:;base64,...` payload                                                                                                       |
| **PHP Stack Trace Disclosure**      | `exec`     | `/dvwa/vulnerabilities/brute/`                        | Triggered `Stack trace: #0` response on injected `username` parameter                                                                                           |
| **HTTP 500 Error**                  | `exec`     | `/dvwa/vulnerabilities/open_redirect/source/info.php` | Server error triggered via `id=id` query parameter                                                                                                              |
| **Full Path Disclosure**            | passive    | `/dvwa/phpinfo.php`                                   | Exposed Windows/XAMPP paths (e.g., `C:\xampp\php\php.ini`, `C:\xampp\tmp`, JDK path, `USERPROFILE` paths)                                                       |
| **Full Path Disclosure**            | passive    | `/dvwa/instructions.php`                              | Exposed generic documentation paths (e.g., `/etc/php/x.x/...`, `/var/www/html/DVWA/`)                                                                           |
| **Missing Security Headers**        | passive    | `/dvwa/` & `/dvwa/vulnerabilities/csp/`               | Missing `Content-Security-Policy` (plus `default-src`, `object-src`, `base-uri`, `frame-ancestors`, `form-action`), `X-Frame-Options`, `X-Content-Type-Options` |
| **Cookie Flags Missing**            | passive    | `/dvwa/vulnerabilities/csrf/test_credentials.php`     | `PHPSESSID` missing `HttpOnly` and `Secure` flags                                                                                                               |
| **Cleartext Transport**             | passive    | `/dvwa/` & multiple forms                             | Plain HTTP without HTTPS redirect; password fields (`password`, `password_new`, `password_conf`) and POST data sent unencrypted                                 |

### Suppressed Passive Alerts

- `http_headers`: 142 suppressed
- `information_disclosure`: 68 suppressed
- `https_redirect`: 62 suppressed
- `csp`: 55 suppressed
- `unsecure_password`: 8 suppressed

---

## Scan Caveats & Coverage Notes

- **Authentication Confirmed:** Protected routes (`csrf`, `open_redirect`, `brute`, `fi`, `cryptography`, `xss_s`, `sqli_blind`) were crawled and tested with the active `PHPSESSID` cookie.
- **Timeouts & Skipped Requests:** The `exec` module skipped `18` requests and timed out on `csrf`, `cryptography/index.php`, `brute`, `csrf/test_credentials.php`, and `sqli_blind`; `file` skipped `4` requests.
- **Silent Modules:** `sql`, `upload`, `xss`, and `permanentxss` printed no hits to stdout. This does **not** confirm absence of vulnerabilities—forms with anti-CSRF tokens or local timeouts can suppress automated detection.
- **Environment Dependencies:** `ssl` was skipped (`sslscan` not in `PATH`). `ssrf` queried Wapiti's external check endpoint (`wapiti3.ovh`).

---

## Defensive Remediation Takeaways

- **Open Redirect:** Allowlist permitted redirect targets (relative paths only); reject external schemes and protocol-relative URLs (`//`).
- **File Inclusion / Eval:** Map `page` parameters strictly to an allowlist of local files; never pass raw user input to `include`/`require`.
- **Headers & Cookies:** Configure `Content-Security-Policy`, `X-Frame-Options`, and `X-Content-Type-Options: nosniff`; set `HttpOnly`, `Secure` (over HTTPS), and `SameSite` on session cookies.
- **Information Exposure:** Remove or restrict `phpinfo.php` and disable verbose stack traces in non-debug environments.
