# INV-W1: Local Benchmark Environment, Ground Truth & Tool Recording Specification

| Metadata        | Details                                                                                |
| :-------------- | :------------------------------------------------------------------------------------- |
| **Task ID**     | `INV-W1` _(Phase 1 — Investigation of Web Scanning Tools)_                             |
| **Status**      | Completed                                                                              |
| **Environment** | Windows 11 _(Native, non-Docker deployment; targets bound to / polled on `127.0.0.1`)_ |
| **Lab Root**    | `C:\Security Lab\targets`                                                              |

---

## 1. Local Target Applications Setup & Startup Script

All three intentionally vulnerable web applications are configured locally on Windows 11 and checked via `start_targets.ps1` (polling up to 6 attempts at 5-second intervals).

| Application                                  | Local Path & Stack                                                          | Local Address & Port            | Startup & Isolation Behavior (`start_targets.ps1`)                                                                                                                                                                               | Official Reference                                           |
| :------------------------------------------- | :-------------------------------------------------------------------------- | :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| **OWASP Juice Shop**                         | `C:\Security Lab\targets\juice-shop` _(v20.5.0, Node.js v24.21.0, SQLite3)_ | `http://127.0.0.1:3000`         | Spawned in a new PowerShell window with `NODE_ENV='development'`, `SERVER_HOST='127.0.0.1'`, and `npm start` (`sqlite3` rebuilt for Node.js v24).                                                                                | [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) |
| **DVWA** _(Damn Vulnerable Web Application)_ | PHP / MariaDB via XAMPP                                                     | `http://127.0.0.1:8081/dvwa`    | Polled at `http://127.0.0.1:8081/dvwa` by the script _(started externally via XAMPP)_; configured via `config.inc.php`, resolved `3306` / `MySQL80` conflict, security level set to `Low`.                                       | [DVWA Repository](https://github.com/digininja/DVWA)         |
| **OWASP WebGoat**                            | `C:\Security Lab\targets\WebGoat` / `webgoat\webgoat-*.jar` _(JDK 25)_      | `http://127.0.0.1:8080/WebGoat` | Spawned in a new PowerShell window via `webgoat-*.jar` if present, or `.\mvnw.cmd spring-boot:run` with `JAVA_HOME='C:\Program Files\Microsoft\jdk-25.0.5.103-hotspot'`, `--server.address=127.0.0.1`, and `--server.port=8080`. | [OWASP WebGoat](https://github.com/webgoat)                  |

### Operational Notes from `start_targets.ps1`

- Uses `$ErrorActionPreference = "Stop"` and polls `http://127.0.0.1:3000`, `http://127.0.0.1:8081/dvwa`, and `http://127.0.0.1:8080/WebGoat` with `Invoke-WebRequest -UseBasicParsing -TimeoutSec 5`.
- Because Juice Shop and WebGoat open separate `-NoExit` PowerShell windows, verify both child windows stay running and that DVWA on port `8081` is already running before starting a benchmark scan.

---

## 2. Ground Truth Vulnerability Baseline

To measure detection coverage, false positives, and missed findings across reference tools (`INV-W2`–`INV-W5`) and our custom Python scanner (`WSC-21`), each local target's known vulnerability classes are documented below:

### 2.1 OWASP Juice Shop (`http://127.0.0.1:3000`)

- **Injection:** SQL Injection (login bypass and search/API query injection) and NoSQL / server-side input flaws.
- **Broken Authentication & Access Control:** Weak password/reset flows, forged JWT/session handling, IDOR (accessing other users' baskets, orders, and feedback), and unauthorized admin endpoint access.
- **Client-Side & Misconfiguration:** Reflected/DOM XSS, CORS misconfigurations, sensitive file/data exposure (`/ftp`, backup/package files), and verbose error/stack trace disclosure.
- **Reference:** Built-in Score Board (`/#/score-board`) & [Juice Shop Docs](https://pwning.owasp-juice.shop/).

### 2.2 DVWA (`http://127.0.0.1:8081/dvwa`, Security Level: `Low`)

- **Injection:** Error-based and blind (boolean/time-based) SQL Injection, OS Command Injection.
- **Input & File Handling:** Path Traversal / Local File Inclusion (LFI), Unrestricted File Upload, Open Redirect.
- **Client-Side & Session Security:** Reflected XSS, Stored XSS, CSRF, Weak Session IDs, Brute-Force / missing login rate limiting, and missing HTTP security headers / cookie flags (`HttpOnly`, `Secure`, `SameSite`).
- **Reference:** [DVWA Modules](https://github.com/digininja/DVWA#vulnerabilities).

### 2.3 OWASP WebGoat (`http://127.0.0.1:8080/WebGoat`)

- **Injection:** SQL Injection (string, numeric, blind), Path Traversal, XXE / SSRF lessons.
- **Authentication & Access Control:** Authentication bypasses, Broken Access Control / IDOR, JWT tampering, and session management flaws.
- **Client-Side & Configuration:** Reflected/DOM XSS, CSRF, and insecure HTTP/CORS configurations.
- **Reference:** [WebGoat Repository](https://github.com/webgoat/webgoat).

---

## 3. Tool Evaluation Recording Schema (`INV-W2`–`INV-W6`)

Every reference tool evaluated against the local targets (OWASP ZAP, Nuclei, Nikto, Wapiti) will be recorded consistently using the fields below, with raw outputs stored under `fixtures/` for `INV-W6`:

| Record Field                | Description & Measurement Standard                                                                                            |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| **Tool & Version**          | Exact tool name, CLI/release version, and runtime environment _(Java, Python, Go binary)_                                     |
| **Command & Scan Profile**  | Exact command/API options used, scan mode _(passive/baseline, active, spider/AJAX spider)_, and authentication method         |
| **Target & Scope Config**   | Target `127.0.0.1` URL, authenticated user role/session state, rate limit, and exclusion rules                                |
| **Runtime & Stability**     | Start/end time, total duration _(seconds)_, resource behavior, and any hangs, timeouts, or early terminations                 |
| **Raw Findings Count**      | Total alerts/issues reported, grouped by tool severity and confidence rating                                                  |
| **Ground-Truth Mapping**    | Breakdown of **True Positives** _(matched to Section 2)_, **False Positives**, and **False Negatives** _(missed known flaws)_ |
| **Output Format & Fixture** | Output format _(JSON/XML/TXT)_, key schema fields for normalization, and saved path under `fixtures/`                         |
| **Operational Notes**       | Windows 11 setup quirks, tuning observations, and relevance to our Phase 1 check catalogue (`INV-W5` / `INV-W7`)              |
