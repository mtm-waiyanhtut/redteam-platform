# Nikto Baseline Reconnaissance — OWASP Juice Shop

**Date:** 2026-12-18

**Target:** `http://172.23.176.1:3000` (`DESKTOP-E94PD0J.mshome.net`)

**Tool:** Nikto `v2.1.5` (WSL Ubuntu)

**Scan Window:** `02:56:28` – `02:58:11 GMT0` (103 seconds)

**Summary:** `6544 items checked: 2 error(s) and 11 item(s) reported on remote host`

## 1. Environment Choice: Why WSL Ubuntu?

Running Nikto natively on Windows via Strawberry Perl resulted in connection errors and environment friction. Moving execution into **WSL (Ubuntu)** solved this cleanly:

- **Native Perl & networking stack:** Avoids Windows Perl module quirks and socket/connection failures.

- **Host reachability:** Targets bound on the Windows host are directly reachable from WSL via the default gateway IP:

  ```bash
  WIN_IP=$(ip route show | awk '/default/ {print $3}')
  nikto -h http://$WIN_IP:3000 -o ~/nikto-juice-shop.txt
  ```

- **Version note:** Ubuntu's `apt` package ships `v2.1.5` (functional for baseline checks). A newer build can be cloned into `~/tools/nikto` if updated signatures are needed later.

## 2. Purpose & Role of Nikto

Nikto is a **stateless, signature-driven web server scanner** designed for rapid baseline reconnaissance rather than deep application exploitation.

- **Main purpose:** Identify outdated servers, dangerous default files, misconfigurations, information-leaking headers, and exposed paths/directories.

- **Why it stands out:** Lightweight, fast to execute, requires minimal setup, and produces immediately readable findings useful for establishing a target baseline.

- **Why unauthenticated is sufficient:** Nikto probes server-level responses, HTTP headers, `robots.txt`, and known paths—most of which are exposed before login. It does not maintain complex SPA session states or crawl authenticated workflows, so unauthenticated runs capture its intended scope cleanly.

## 3. Scan Findings (`http://172.23.176.1:3000`)

| Finding                              | Output / Detail                                                                                        | Note                                                    |
| :----------------------------------- | :----------------------------------------------------------------------------------------------------- | :------------------------------------------------------ |
| **Server Banner**                    | `No banner retrieved`                                                                                  | Banner suppressed or omitted                            |
| **ETag Inode Leak**                  | `0xW/2721 0x1a258dd58b6` on `/`                                                                        | Minor fingerprinting exposure via ETags                 |
| **Exposed Directory (`robots.txt`)** | `/ftp/` in `robots.txt` (`HTTP 200`)                                                                   | Non-forbidden/non-redirect response; inspect manually   |
| **OSVDB-3092 (`/ftp/`)**             | `/ftp/: This might be interesting...`                                                                  | Confirmed via Nikto directory dictionary                |
| **OSVDB-3092 (`/public/`)**          | `/public/: This might be interesting...`                                                               | Potentially exposed directory; inspect manually         |
| **Permissive CORS**                  | `access-control-allow-origin: *`                                                                       | Broad methods allowed: `GET,HEAD,PUT,PATCH,POST,DELETE` |
| **Custom Header**                    | `x-recruiting: /#/jobs`                                                                                | Informational disclosure / application Easter egg       |
| **Security Headers Present**         | `x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`, `permissions-policy: payment=(self)` | Baseline hardening headers observed                     |
| **CGI Directories**                  | None found                                                                                             | Re-run with `-C all` to force exhaustive checks         |

## 4. Follow-Up Manual Checks

```bash
curl -i http://$WIN_IP:3000/robots.txt
curl -i http://$WIN_IP:3000/ftp/
curl -i http://$WIN_IP:3000/public/
```

For additional local targets (e.g., DVWA on `:8081/dvwa/`), expect unauthenticated Nikto runs to primarily assess server headers and the login page itself.
