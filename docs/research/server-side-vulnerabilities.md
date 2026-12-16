# Server-Side Vulnerabilities

## Path / Directory Traversal

Read (or write) server files outside base folder using `../` (Unix) or `../` / `..\` (Windows) on unvalidated input; writing can take over server.

## Access Control

Enforces permissions; relies on **authentication** (identity) + **session management** (tracking).

| Type                       | Meaning                                 | Vectors                                                                                    |
| :------------------------- | :-------------------------------------- | :----------------------------------------------------------------------------------------- |
| **Vertical**               | Gain higher privileges (user -> admin). | Exposed URLs (`/admin`, `robots.txt`, JS leaks), tampered params (`?admin=true`, cookies). |
| **Horizontal**             | Access another user's same-level data.  | **IDOR** (Insecure Direct Object Reference): changing `?id=123` or using leaked GUIDs.     |
| **Horizontal -> Vertical** | Compromise admin via horizontal flaw.   | IDOR into admin account -> steal/reset password -> admin access.                           |

## Authentication Vulnerabilities

Flaws in verifying identity; can expose sensitive data/functions and widen attack surface.

| Term                     | Short Meaning                                        | Key Note                                                                                  |
| :----------------------- | :--------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| **Authentication**       | Verifies who you claim to be.                        | Checks identity (e.g., `Carlos123` is actually them).                                     |
| **Authorization**        | Verifies what you are allowed to do.                 | Checks permissions after login (e.g., delete users).                                      |
| **Brute-Force**          | Trial-and-error credential guessing via wordlists.   | Faster with logic/patterns (`firstname.lastname@`, `admin`, predictable password tweaks). |
| **Username Enumeration** | Spotting behavior shifts to confirm valid usernames. | Login or sign-up responses reveal existing users; narrows brute-force targets.            |
| **2FA Bypass**           | Skipping the second verification factor.             | Accessing logged-in pages directly after password step if 2FA state isn't enforced.       |

## SSRF (Server-Side Request Forgery)

Forces the server to make requests to unintended internal or external URLs.

| Target               | How It Works                                                                     | Risk / Why It Works                                                                |
| :------------------- | :------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| **Server Itself**    | Points URL param to `localhost` or `127.0.0.1` (e.g., `http://localhost/admin`). | Localhost may bypass front-end auth checks, disaster recovery rules, or alt ports. |
| **Back-End Systems** | Points URL param to internal/private IPs (e.g., `http://192.168.0.68/admin`).    | Private network services often lack auth or have weaker security.                  |
| **External Systems** | Points URL param to attacker/external hosts.                                     | Can leak sensitive data or auth credentials.                                       |

## File Upload Vulnerabilities

Server saves user files without properly validating name, type, content, or size, allowing dangerous files (e.g., server-side scripts) -> **RCE (Remote Code Execution)**.

- **Web Shell:** Malicious script (PHP, Java, Python) uploaded and executed via HTTP request to run server commands/read files -> full server takeover.
- **Common Flaws & Bypasses:**
  - **Weak blacklists:** Miss obscure dangerous extensions or fail due to parsing differences.
  - **MIME / `Content-Type` trust:** Relying on the `multipart/form-data` part's `Content-Type` header (e.g., `image/jpeg`), which can be spoofed in a proxy without checking real file bytes.
  - **Inconsistent rules:** Validation enforced unevenly across hosts or directories.

## OS Command Injection (Shell Injection)

Runs OS commands via unsanitized input; can compromise the app, hosting infrastructure, and internal systems.

- **Injection trick:** Use command separators (like `&` or `&&`) to chain/isolate commands, e.g., `& echo test &`.

| Check              | Linux         | Windows         |
| :----------------- | :------------ | :-------------- |
| **User**           | `whoami`      | `whoami`        |
| **OS info**        | `uname -a`    | `ver`           |
| **Network config** | `ifconfig`    | `ipconfig /all` |
| **Connections**    | `netstat -an` | `netstat -an`   |
| **Processes**      | `ps -ef`      | `tasklist`      |

## SQL Injection (SQLi)

Alters database queries via untrusted input; can read/modify/delete data, bypass auth, cause DoS, or hit underlying servers/infrastructure.

- **Detection probes:** `'`, SQL expressions (`OR 1=1` vs `OR 1=2`), time delays, or OAST out-of-band callbacks.
- **Key tricks:** `--` comments out trailing SQL (e.g., bypass `AND released = 1` or password check via `administrator'--`); `OR 1=1` forces true condition (caution: can affect `UPDATE`/`DELETE` and cause data loss).
