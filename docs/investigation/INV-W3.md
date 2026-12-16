# INV-W3: Open-Source CLI Web Scanners Investigation (Nuclei, Nikto, Wapiti) & Proxy/DAST Comparison

| Metadata        | Details                                                                                                                                                                                                                                                 |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Task ID**     | `INV-W3` _(Phase 1 — Investigation of Web Scanning Tools)_                                                                                                                                                                                              |
| **Status**      | In Progress                                                                                                                                                                                                                                             |
| **Environment** | Windows 11 _(Native, non-Docker deployment; targets bound to / polled on `127.0.0.1`)_                                                                                                                                                                  |
| **Lab Root**    | `C:\Security Lab\targets` _(Planned fixture directory: `fixtures/cli-scanners/`)_                                                                                                                                                                       |
| **Targets**     | [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) (`http://127.0.0.1:3000`), [DVWA](https://github.com/digininja/DVWA) (`http://127.0.0.1:8081/dvwa`), [OWASP WebGoat](https://github.com/webgoat/webgoat) (`http://127.0.0.1:8080/WebGoat`) |

---

## 1. Purpose & Alignment with Phase 1 (`redteam-platform`)

`INV-W3` evaluates three open-source command-line scanners—**Nuclei**, **Nikto**, and **Wapiti**—against our local `127.0.0.1` benchmark targets and compares their role against **OWASP ZAP** and **Burp Suite**.

- **Goal:** Understand what each CLI scanner detects, how fast it runs, what runtime/language prerequisites apply, and how its structured output normalizes into our finding schema (`WSC-18`) before locking the Phase 1 check catalogue (`INV-W5` / `INV-W7`) and building our Python scanner (`WSC-01`–`WSC-21`).
- **Scope Boundary:** None of these tools require mastery of Go, Perl, or Python just to install and run from the CLI. Language knowledge only becomes useful when building from source (`Go`), writing custom Python wrappers/parsers (`Python`), or editing internal scripts/plugins (`Perl`); Nuclei checks themselves are authored in **YAML** templates.

---

## 2. CLI Scanners vs. OWASP ZAP & Burp Suite

| Tool / Platform                                          | Interface & Architecture                | Primary Role & Detection Focus                                                                                                                                    | Runtime / Cost                                              | Structured Output & Automation                                             | Best Role in Phase 1 (`redteam-platform`)                                                             |
| :------------------------------------------------------- | :-------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------- | :------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| **[Nuclei](https://github.com/projectdiscovery/nuclei)** | CLI (Go binary, YAML templates)         | Fast parallel execution of YAML templates for CVEs, exposed panels, misconfigurations, tech fingerprints, and multi-protocol checks (`-as`, `-tags`, `-severity`) | Precompiled binary or Go; free & open-source                | JSON Lines (`-jsonl -o <file>`), CLI reports                               | High-speed signature/template checks and fast regression sweeps across local ports                    |
| **[Nikto](https://hackertarget.com/nikto-tutorial/)**    | CLI (Perl script & DB)                  | Web server & CGI/path checks: risky files, outdated server banners/versions, default paths, headers, and server misconfigurations                                 | Perl runtime; free & open-source                            | JSON (`-Format json` / `jsonv`), CSV, HTML, XML/NBE, TXT                   | Quick baseline server/header/path check; verify exact version (`2.6.0`+ JSON/XML changes) in `INV-W6` |
| **[Wapiti](https://github.com/wapiti-scanner/wapiti)**   | CLI black-box fuzzer (Python 3)         | Crawls links/forms and fuzzes parameters/JSON/uploads for SQLi (error, boolean, time), XSS (reflected/stored), LFI/RFI, RCE, XXE, SSRF, headers/CSP, TLS          | Python 3 (`wapiti3`); free & open-source                    | JSON (`-f json -o <path>`), HTML, XML, TXT, CSV, Markdown; SQLite sessions | CLI black-box crawling and injection/XSS fuzzing with session save/resume                             |
| **OWASP ZAP**                                            | Desktop GUI + Daemon/API + Headless/CLI | Full open-source DAST & proxy workbench with passive/active scanners, traditional/AJAX spidering, scripting, and Automation Framework                             | Java runtime; free & open-source                            | JSON, XML, HTML, SARIF, API exports                                        | Automated DAST baseline, proxy traffic capture, and headless/API comparison (`INV-W2`)                |
| **Burp Suite**                                           | Desktop GUI workbench (Java)            | Intercepting proxy, Repeater, Intruder, sequencer/decoder/inspector workflows, and (in Pro/Enterprise) automated crawler/scanner                                  | Java runtime; free Community Edition or paid Pro/Enterprise | XML / project exports (Pro/manual workflows)                               | Manual request/response inspection, auth/session/token testing, and ground-truth verification         |

### Key Architectural Differences

- **CLI Scanners ([Nuclei](https://github.com/projectdiscovery/nuclei), [Nikto](https://hackertarget.com/nikto-tutorial/), [Wapiti](https://github.com/wapiti-scanner/wapiti)) vs. Proxy/DAST Workbenches (`ZAP`, `Burp Suite`):** CLI scanners are built for scripted invocation, batch runs, and direct log/JSON ingestion without requiring an interactive UI session. ZAP and Burp Suite center on interactive HTTP/HTTPS interception and visual analysis, while also offering broader DAST crawling and inspection workflows.
- **What Each Does Best:**
  - **[Nuclei](https://github.com/projectdiscovery/nuclei)** excels at rapid, template-driven checks for known exposures, misconfigurations, and templates—not deep stateful multi-step app fuzzing.
  - **[Nikto](https://hackertarget.com/nikto-tutorial/)** is a server/CGI/path checker—noisier and narrower on application parameters than a web app fuzzer or DAST engine.
  - **[Wapiti](https://github.com/wapiti-scanner/wapiti)** is a Python black-box crawler and fuzzer targeting application input flaws (SQLi, XSS, file inclusion, command injection, SSRF, XXE, headers).
  - **ZAP** provides an open-source proxy + active/passive DAST scanner that can run via UI, API, or headless automation.
  - **Burp Suite** is strongest for hands-on manual crafting, auth/session testing, and verifying findings when automated tools produce noise or misses.
- **Neither Automated Scanners Nor CLI Tools Replace Manual / Logic Testing:** None of these scanners reliably uncover complex business-logic flaws or authorization edge cases on their own, which is why combining manual testing (Burp Suite / PortSwigger labs) with multi-tool ground-truth runs is essential.

---

## 3. Detailed Tool Profiles & Local `127.0.0.1` Usage Notes

### 3.1 [Nuclei](https://github.com/projectdiscovery/nuclei)

- **Detection & Templates:** Executes declarative YAML templates with matchers and extractors (`regex`, `kval`, `json`, `dsl`, `xpath`) across HTTP and other supported protocols (`DNS`, `TCP`, `SSL/TLS`, etc.).
- **Local Tuning (`127.0.0.1`):** Avoid running every template blindly on every local run if speed matters; use technology-aware selection (`-as`), `-tags`, or `-severity` filters, and write output with `-jsonl -o fixtures/cli-scanners/nuclei_juiceshop.jsonl`.
- **Phase 1 Mapping:** Clean line-delimited JSON records map directly into `WSC-18` finding normalization.

### 3.2 [Nikto](https://hackertarget.com/nikto-tutorial/)

- **Detection & Scope:** Checks web server hygiene, risky files, server software versions/banners, CGI/default paths, and HTTP headers rather than deep application-layer form or workflow fuzzing.
- **Local Tuning (`127.0.0.1`):** Use `-h` / `-p` (such as port `8081` for [DVWA](https://github.com/digininja/DVWA)), `-ssl` when HTTPS is used, `-id` for basic/HTTP auth, `-useproxy` if routing through a proxy, `-Cgidirs`, `-evasion`, and `-maxtime` so long runs do not stall local testing.
- **Phase 1 Mapping:** Record the exact Nikto version (including `2.6.0`+ JSON/XML behavior) and JSON output fields during `INV-W6`.

### 3.3 [Wapiti](https://github.com/wapiti-scanner/wapiti)

- **Detection & Fuzzing:** Crawls URLs, forms, and parameters (`GET`/`POST`, JSON bodies, file uploads) and runs modular attack checks for SQL injection (error, boolean, time-based), XSS (reflected/stored), file disclosure/inclusion, command execution, XXE, headers/cookies/CSP, and TLS.
- **Local Tuning (`127.0.0.1`):** Use `-u <target>`, `-f json -o <path>`, `-d <depth>`, `-m <modules>`, and `--exclude <pattern>` (for example, excluding logout or destructive routes on [DVWA](https://github.com/digininja/DVWA) at `http://127.0.0.1:8081/dvwa` or [OWASP WebGoat](https://github.com/webgoat/webgoat) at `http://127.0.0.1:8080/WebGoat`), and leverage SQLite session persistence to resume interrupted scans.
- **Phase 1 Mapping:** Useful as a reference Python black-box crawler/fuzzer benchmark alongside ZAP and our custom Python scanner (`WSC-01`–`WSC-21`).

---

## 4. Local Run & Fixture Log (`INV-W3` / `INV-W6`)

All raw scan outputs will be saved under `fixtures/cli-scanners/` and analyzed using the standardized recording schema defined in `INV-W1` (Section 3), benchmarked against the ground-truth baselines for [OWASP Juice Shop](https://pwning.owasp-juice.shop/), [DVWA Modules](https://github.com/digininja/DVWA#vulnerabilities), and [OWASP WebGoat](https://github.com/webgoat/webgoat):

| Tool & Version         | Target (`127.0.0.1`)            | Command / Key Flags & Auth                          | Duration (s) | Raw Findings Count | TP / FP / FN (vs. `INV-W1` Sec. 2) | Fixture File                                   | Observations & Tuning Notes |
| :--------------------- | :------------------------------ | :-------------------------------------------------- | :----------- | :----------------- | :--------------------------------- | :--------------------------------------------- | :-------------------------- |
| _Nuclei (version TBD)_ | `http://127.0.0.1:3000`         | _TBD (`-as` / `-tags` / `-jsonl -o`)_               | _TBD_        | _TBD_              | _TBD_                              | `fixtures/cli-scanners/nuclei_juiceshop.jsonl` | _Record after run_          |
| _Nikto (version TBD)_  | `http://127.0.0.1:8081/dvwa`    | _TBD (`-h`, `-p 8081`, `-Format json`, `-output`)_  | _TBD_        | _TBD_              | _TBD_                              | `fixtures/cli-scanners/nikto_dvwa.json`        | _Record after run_          |
| _Wapiti (version TBD)_ | `http://127.0.0.1:8081/dvwa`    | _TBD (`-u`, `-f json -o`, `-d`, `-m`, `--exclude`)_ | _TBD_        | _TBD_              | _TBD_                              | `fixtures/cli-scanners/wapiti_dvwa.json`       | _Record after run_          |
| _Wapiti (version TBD)_ | `http://127.0.0.1:8080/WebGoat` | _TBD (`-u`, `-f json -o`, `-d`, `-m`, `--exclude`)_ | _TBD_        | _TBD_              | _TBD_                              | `fixtures/cli-scanners/wapiti_webgoat.json`    | _Record after run_          |
