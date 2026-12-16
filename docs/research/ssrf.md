# Server-Side Request Forgery (SSRF) — Study Notes

**SSRF** allows an attacker to force a server-side application to make unintended HTTP/network requests to internal resources or arbitrary external systems.

- **Impact:** Unauthorized data access or actions on the app or internal back-end systems, potential arbitrary command execution, credential leaks, or outbound attacks originating from the vulnerable server's identity.

---

## 1. Common SSRF Targets & Trust Flaws

- **Against the Host Server (Loopback):** Targets `127.0.0.1` or `localhost` (e.g., `stockApi=http://localhost/admin`) to reach local endpoints or bypass local trust assumptions:
  - Reverse proxy / front-end access controls skipped on loopback connections.
  - Unauthenticated disaster-recovery / local-admin shortcuts.
  - Services bound to non-public ports or local interfaces.
- **Against Internal Back-End Systems:** Reaches non-routable private IP ranges (e.g., `http://192.168.0.68/admin`) that lack direct external access and often have weaker authentication or security controls.

---

## 2. Bypassing SSRF Defenses

### Blocklist Filter Bypasses

When `127.0.0.1`, `localhost`, or paths like `/admin` are blocked:

- **Alternative IP formats:** Decimal (`2130706433`), octal (`017700000001`), or short form (`127.1`).
- **DNS resolving to loopback:** Domain pointing to `127.0.0.1` (e.g., `spoofed.burpcollaborator.net`).
- **Encoding / casing:** URL encoding or case variation on blocked strings/paths.
- **Redirect chains:** Attacker-controlled URL redirecting to the target—test different HTTP redirect status codes and protocol switches (e.g., `http:` $\rightarrow$ `https:`).

### Allowlist Filter Bypasses (URL Parser Discrepancies)

Exploit differences between validation/parsing logic and the HTTP client:

- **Userinfo / `@`:** `https://expected-host:fakepassword@evil-host`
- **Fragment `#`:** `https://evil-host#expected-host`
- **Subdomain / DNS hierarchy:** `https://expected-host.evil-host`
- **URL encoding / double encoding:** Confuses filters vs. back-end request/redirect parsers (especially when servers recursively URL-decode).

### Chaining Open Redirection

If an allowlisted domain has an open redirect and the back-end HTTP client follows redirects:

```http
POST /product/stock HTTP/1.0
Content-Type: application/x-www-form-urlencoded

stockApi=http://weliketoshop.net/product/nextProduct?currentProductId=6&path=http://192.168.0.68/admin
```

---

## 3. Blind SSRF & Finding Hidden Attack Surface

- **Blind SSRF:** Back-end request happens, but the response is not returned in the front-end response. Usually lower impact than informed SSRF (no direct data read), though it can probe internal hosts/vulnerabilities or trigger client/HTTP-parser bugs leading to RCE.
- **Out-of-Band (OAST) Detection:** Use **Burp Collaborator** domains to spot incoming callbacks.
  > **Note:** A **DNS lookup** with **no HTTP request** often means outbound DNS is allowed while outbound HTTP egress is blocked by network controls.
- **Hidden Attack Surfaces:**
  - **Partial URLs / paths / hostnames:** Parameters inserted into a larger server-constructed URL (control may be restricted to part of the URL).
  - **Data formats with URLs:** Formats like **XML** (can also overlap with XXE / SSRF via XXE).
  - **`Referer` header:** Server-side analytics/link-tracking tools that fetch external URLs found in `Referer`.
