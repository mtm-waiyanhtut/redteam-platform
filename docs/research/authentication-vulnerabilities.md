# Authentication Vulnerabilities — Study Notes

**Authentication** verifies who a user/client is; **authorization** determines what an authenticated user is allowed to do.

| Authentication Factor Type           | Examples                                                    | Notes / Trade-offs                                                                          |
| :----------------------------------- | :---------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| **Knowledge** (something you know)   | Passwords, security answers                                 | Vulnerable to guessing, brute-force, credential stuffing, or password reuse.                |
| **Possession** (something you have)  | Hardware tokens (e.g., RSA), authenticator apps, phones/SMS | Dedicated generators/apps are stronger; SMS is vulnerable to interception and SIM swapping. |
| **Inherence** (something you are/do) | Biometrics, behavioral patterns                             | Often impractical for general web apps.                                                     |

- **How Vulnerabilities Arise:** Weak protection against brute-force attacks or **broken authentication** (logic flaws / poor coding that let attackers bypass checks).
- **Impact:** Compromise of user or high-privilege (admin) accounts $\rightarrow$ unauthorized data access, internal/admin surface exposure, full app takeover, or back-end/internal infrastructure access (even low-privileged accounts can expose sensitive data or internal routes).

---

## 1. Password-Based Login, Enumeration & Brute-Force Flaws

### Usernames & Passwords

- **Username discovery:** Predictable patterns (`firstname.lastname@company.com`, `admin`, `administrator`), unauthenticated profile pages, or leaked emails in HTTP responses.
- **Password policies vs. human behavior:** Length, mixed case, and special characters slow pure random guessing, but users often adapt memorable passwords (`mypassword` $\rightarrow$ `Mypassword1!` / `Myp4$$w0rd`) or make small incremental edits across rotations (`Mypassword1!` $\rightarrow$ `Mypassword1?` / `Mypassword2!`).

### Username Enumeration Signals

Watch for subtle differences between valid and invalid usernames on login or registration forms:

- **HTTP status codes:** A different status code on an occasional request can flag a valid username.
- **Error messages:** Distinct wording—even a single character or whitespace difference—between bad username vs. bad password.
- **Response times:** Extra processing when a username exists (such as checking a password only after validating the username), exaggerated by sending an overly long password.

### Brute-Force Protections & Bypass Patterns

| Defense Mechanism           | Common Flaws / Bypasses                                                                                                                                                                                                                                                                                                                 |
| :-------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Account Locking**         | • Lockout messages can leak valid usernames.<br>• **Password spraying:** Test a tiny password list (within the allowed attempt threshold, e.g., $\le 3$ tries) across many usernames so no single account locks.<br>• **Credential stuffing:** Single-attempt per `username:password` pair from breach lists avoids multi-try lockouts. |
| **IP / User Rate Limiting** | • IP spoofing/rotation can bypass IP-based blocks.<br>• Counter resets on successful login $\rightarrow$ interleave valid logins for your own account during an attack.<br>• Guessing multiple passwords in a single request where limits count requests rather than attempts.                                                          |
| **HTTP Basic Auth**         | Sends `Authorization: Basic base64(username:password)` on every request $\rightarrow$ exposed over non-HTTPS/no-HSTS connections, often lacks brute-force throttling, and offers no built-in CSRF protection.                                                                                                                           |

---

## 2. Multi-Factor Authentication (2FA) Flaws

- **True 2FA vs. Single-Factor in Disguise:** Email 2FA typically relies on email account knowledge again—effectively a longer single-factor flow rather than independent factors.
- **Token Delivery Risks:** Dedicated hardware tokens or authenticator apps (e.g., Google Authenticator) generate codes locally; SMS codes can be intercepted or hijacked via **SIM swapping**.
- **Step Skip / Missing Enforcement:** In multi-step logins (password first, code on a separate screen), test navigating directly to authenticated pages before completing step two.
- **Session/Account Binding Flaws:** If step two trusts a mutable cookie/parameter (e.g., `Cookie: account=carlos`) rather than server-bound session state, changing it to `victim-user` and brute-forcing the code can log in without knowing the password.
- **Weak Code Throttling:** Short numeric codes (4–6 digits) without strong rate limiting can be brute-forced—including workflows that auto-logout after failed tries when automated via **Burp Intruder** macros or **Turbo Intruder**.

---

## 3. Supplementary Flows: "Remember Me", Password Reset & Password Change

Attackers who can register accounts can inspect and test secondary account flows—which require the same security rigor as the main login page.

- **"Remember Me" Cookies:**
  - Predictable formulas (e.g., static values, username + timestamp, or password material) can be inferred from your own cookie, leaked open-source logic, or stolen via **XSS**.
  - **Base64 is encoding, not encryption.** Unsalted hashes can be cracked via precomputed/online hash lookups and may lack login-style attempt limits.
- **Password Reset:**
  - **Emailed passwords/temp passwords:** Persistent passwords over email/inboxes create interception and inbox-storage/sync risks; temporary values need short lifetimes or forced immediate rotation.
  - **Predictable reset URLs:** `?user=victim-user` lets attackers target arbitrary accounts directly.
  - **High-entropy tokens:** Use unguessable, user-agnostic tokens with short expiration, single use (destroyed immediately after reset), **re-validation on form submission** (not just on `GET` page load), and protection against **password reset poisoning** when reset URLs are dynamically built.
- **Password Change:**
  - Shares credential-check risks with login; watch for missing session/identity checks or modifiable hidden/body parameters (such as `username`) allowing account targeting, enumeration, or brute-forcing.

---

## 4. Defensive Checklist

- **Protect credentials & hide user existence:** Enforce HTTPS (with HTTP $\rightarrow$ HTTPS redirects/HSTS); avoid leaking usernames/emails in responses or public profiles; keep error messages, status codes, and response times uniform across valid/invalid user attempts.
- **Enforce strong passwords & anti-automation:** Pair real-time strength feedback (e.g., `zxcvbn`) with strict, spoof-resistant rate limiting and CAPTCHAs after thresholds.
- **Harden 2FA & supplementary flows:** Use independent factors (ideally app/hardware generators), enforce 2FA completion server-side before granting access, bind 2FA to the authenticated session, validate reset tokens on submission, and audit password reset/change and "remember me" logic thoroughly.
