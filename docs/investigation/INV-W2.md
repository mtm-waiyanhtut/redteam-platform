# INV-W2: Reference Tool Investigation — OWASP ZAP

| Metadata          | Details                                                                                                                                                                                                                            |
| :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Task ID**       | `INV-W2` _(Phase 1 — Investigation of Web Scanning Tools)_                                                                                                                                                                         |
| **Status**        | Reference Specification Ready _(Pending Final Benchmark Metrics)_                                                                                                                                                                  |
| **Environment**   | Windows 11 _(Native Java installation; local targets bound to `127.0.0.1`)_                                                                                                                                                        |
| **Official Docs** | [OWASP ZAP Docs](https://www.zaproxy.org/docs/) • [ZAP Alerts Directory](https://www.zaproxy.org/docs/alerts/) • [Traditional JSON Report](https://www.zaproxy.org/docs/desktop/addons/report-generation/report-traditional-json/) |

---

## 1. Local Installation & Execution Modes

OWASP ZAP is installed natively on Windows 11 and acts as our primary reference benchmark for crawler coverage, passive/active check rules, alert taxonomy, and false-positive tuning against our custom Python scanner (`WSC-01`–`WSC-21`).

### Launch Options on Windows 11

- **GUI Desktop Mode (`zap.bat`)**
  - Used for interactive exploration, inspecting the Sites Tree, configuring Contexts/authentication, reviewing alerts, and exporting reports via `Report -> Generate Report...`.
- **Headless / Daemon Mode (CLI & API Automation)**
  - Runs ZAP in the background on `127.0.0.1:8090` to avoid port collisions with WebGoat (`8080`) and DVWA (`8081`):
    ```powershell
    # Run from the OWASP ZAP installation directory
    .\zap.bat -daemon -host 127.0.0.1 -port 8090 -config api.key=<YOUR_API_KEY>
    ```
- **Automation Framework (`-autorun`)**
  - Uses ZAP's YAML-based Automation Framework (`.\zap.bat -cmd -autorun plan.yaml`) for repeatable native Windows runs (spider $\rightarrow$ passive wait $\rightarrow$ active scan $\rightarrow$ JSON export) without relying on Docker wrapper scripts.

---

## 2. Scan Modes

| Mode                   | How ZAP Runs It                                                                                                               | Role in Our Project (`redteam-platform`)                                                                  |
| :--------------------- | :---------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| **Baseline (Passive)** | Spiders the target and runs **passive rules only** on observed HTTP requests/responses without sending attack payloads.       | Safe reference for production scan profiles (`WSC-06`, `WSC-07`) and passive checks (`WSC-08`–`WSC-11`).  |
| **Active (Full Scan)** | Spiders first, then injects active test payloads into discovered URL params, forms, headers, and JSON/XML bodies.             | Benchmark reference for active checks (`WSC-12`–`WSC-17`) and quality tuning (`WSC-21`) on local targets. |
| **API Scan**           | Imports **OpenAPI/Swagger**, **GraphQL**, or **SOAP** definitions and runs API-focused rules while skipping HTML-only checks. | Reference for API discovery (`WSC-04`, `WSC-11`) and optional OpenAPI scanning (`OPT-03`).                |

---

## 3. Spidering & Discovery Engines

- **Traditional Spider**
  - **How it works:** Fast HTTP-based crawler that parses HTML links, forms, `robots.txt`, and sitemaps.
  - **Project alignment:** Best for server-rendered apps (`DVWA`, traditional `WebGoat` pages) and matches the scope of our Phase 1 Python crawler (`WSC-04`).
- **AJAX Spider / Client Spider**
  - **How it works:** Drives a real browser (Chrome/Firefox) to execute JavaScript and uncover client-side routes in Single-Page Applications (`OWASP Juice Shop`).
  - **Project alignment:** Used in ZAP for complete local ground-truth coverage, while headless browser crawling in our custom scanner is deferred to `OPT-01`.

---

## 4. Authentication & Session Handling

ZAP manages authenticated scans through **Contexts**:

1. **Scope & Exclusions:** Define included URL regexes and exclude logout/reset endpoints so the scanner does not kill its own session _(mirrors `WSC-05`)_.
2. **Authentication Methods:** Supports **Form-Based**, **JSON-Based**, **HTTP/NTLM**, **Script-Based**, and **Browser-Based / Auto-Detect** authentication.
3. **Session Tracking & Verification:** Maintains session cookies or `Authorization`/JWT headers, monitors logged-in/logged-out indicators, and automatically re-authenticates if a session expires mid-scan.

---

## 5. Alert Taxonomy & Check Categories

ZAP splits rules into **Passive** (traffic inspection only) and **Active** (payload injection), identified by numeric Plugin IDs (e.g., `10010`–`10038` for passive header/cookie checks; `40012`+ / `90019`+ for active checks). Each rule can be tuned via:

- **Alert Threshold** (`Off`, `Low`, `Medium`, `High`): Controls sensitivity to false positives.
- **Attack Strength** (`Low`, `Medium`, `High`, `Insane`): Controls payload volume and scan duration.

### Mapping ZAP Alert Families to Phase 1 Checks

| Phase 1 Group                         | ZAP Alert Categories Used as Reference                                                                                                                                                                                                                             |
| :------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Passive (`WSC-08`–`WSC-11`)**       | Missing security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`), insecure cookie flags (`HttpOnly`, `Secure`, `SameSite`), permissive CORS, server version banners, stack traces/DB errors, directory listings, and exposed sensitive files. |
| **Active Inputs (`WSC-13`–`WSC-15`)** | Reflected XSS, SQL Injection (error/boolean/time-based), Path Traversal, Open Redirect, and CRLF/Header Injection.                                                                                                                                                 |
| **Auth & Access (`WSC-16`–`WSC-17`)** | Session fixation, weak auth/session indicators, and multi-user access control comparisons _(via ZAP's Access Control add-on)_.                                                                                                                                     |

---

## 6. JSON Report Fields & Schema Mapping

ZAP's `traditional-json` (and `traditional-json-plus`, which embeds full request/response payloads) outputs report metadata (`@programName`, `@version`, `@generated`) and a `site[]` array containing `alerts[]`.

| ZAP JSON Field                    | Description                                                                  | Maps to Our Model (`WSC-18` / `WSC-20`)      |
| :-------------------------------- | :--------------------------------------------------------------------------- | :------------------------------------------- |
| `pluginid` / `alertRef`           | Numeric ZAP rule ID _(e.g., `10038`, `40012`)_                               | Check / rule reference ID                    |
| `name` / `alert`                  | Human-readable vulnerability name                                            | `title`                                      |
| `riskcode` / `riskdesc`           | Severity (`0`=Info, `1`=Low, `2`=Medium, `3`=High)                           | `severity` _(kept separate from confidence)_ |
| `confidence`                      | Certainty (`0`=False Positive, `1`=Low, `2`=Medium, `3`=High, `4`=Confirmed) | `confidence`                                 |
| `cweid` / `wascid`                | CWE and WASC taxonomy IDs                                                    | `cwe` / OWASP category mapping               |
| `desc` / `solution` / `reference` | Issue explanation, fix guidance, and external links                          | Finding details / AI triage context          |
| `instances[].uri`                 | Affected URL                                                                 | `url`                                        |
| `instances[].method`              | HTTP verb (`GET`, `POST`, etc.)                                              | `method`                                     |
| `instances[].param`               | Target parameter or header name                                              | `parameter`                                  |
| `instances[].attack`              | Sent probe payload _(active alerts only)_                                    | Probe metadata                               |
| `instances[].evidence`            | Matched string from request or response                                      | Redacted evidence snippet (`WSC-20`)         |
| `instances[].otherinfo`           | Extra rule diagnostics _(e.g., timing delta)_                                | Additional finding notes                     |

---

## 7. Speed, Resource Behavior & Benchmark Guidelines

- **Passive / Spider Runs:** Fast (seconds to ~2 minutes locally) with low CPU and memory usage.
- **Full Active Runs:** Resource-heavy on a single Windows 11 machine; enabling all active rules at high strength against large apps (`Juice Shop` or `WebGoat`) generates thousands of requests, raises CPU/fan load, and causes progress percentages to fluctuate as newly discovered endpoints are queued.

### Practical Rules for Clean Local Benchmarks (`INV-W5` / `WSC-21`)

1. Run **Baseline (Passive)** and **Targeted Active Policies** (only rule families matching `WSC-08`–`WSC-17` at `Medium` strength/threshold) instead of all rules at `Insane` strength.
2. Exclude logout, database-reset, and static asset URLs in the ZAP Context before scanning.
3. Export reports as **`traditional-json`** into `fixtures/zap/` for `INV-W6` and `WSC-21`.

---

## 8. Local Benchmark Run Log _(To Fill After Executing Runs)_

| Target App & URL                                     | Scan Mode / Policy         | Auth State    | Runtime (s) | Alerts (`H / M / L / I`) | Saved Fixture Path              | Notes            |
| :--------------------------------------------------- | :------------------------- | :------------ | :---------- | :----------------------- | :------------------------------ | :--------------- |
| **OWASP Juice Shop**<br>`http://127.0.0.1:3000`      | Baseline / Targeted Active | Unauth / Auth | _TBD_       | _TBD_                    | `fixtures/zap/juiceshop_*.json` | _Fill after run_ |
| **DVWA (`Low`)**<br>`http://127.0.0.1:8081/dvwa`     | Baseline / Targeted Active | Authenticated | _TBD_       | _TBD_                    | `fixtures/zap/dvwa_*.json`      | _Fill after run_ |
| **OWASP WebGoat**<br>`http://127.0.0.1:8080/WebGoat` | Baseline / Targeted Active | Authenticated | _TBD_       | _TBD_                    | `fixtures/zap/webgoat_*.json`   | _Fill after run_ |
