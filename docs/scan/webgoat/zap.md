# OWASP ZAP Authenticated Scan Procedure (WebGoat)

Reference procedure for running an authenticated OWASP ZAP scan against a local **WebGoat** instance (`http://127.0.0.1:8080/WebGoat`), maintaining authenticated session state across `/WebGoat` lesson routes, and triaging findings.

## 1. Environment & Configuration Summary

| Parameter                  | Value / Setting                              | Notes                                                                                                |
| :------------------------- | :------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| **Target**                 | `http://127.0.0.1:8080/WebGoat`              | Scoped local WebGoat Java/Spring Boot instance (adjust host/port to match your lab setup)            |
| **Context Scope**          | Include `http://127.0.0.1:8080/WebGoat.*`    | Exclude `.*logout.*` and optional `.*reset.*` paths so sessions and lesson progress stay intact      |
| **Auth Mechanism**         | Authenticated WebGoat session / user context | Verify login and lesson cookies/headers in **History** and keep session state active across requests |
| **Session Management**     | Active session tracking for `/WebGoat`       | Prevents requests from dropping to `302` login redirects or `401`/`403` unauthenticated responses    |
| **Verification & Logouts** | Protected `/WebGoat` route check (`200 OK`)  | Distinguish authenticated lesson responses (`200 OK`) from login redirects (`302`) or login forms    |
| **Lesson Discovery**       | Manual browse + Spider + AJAX Spider         | Many WebGoat lessons and XHR/API calls only load dynamically after opening or interacting with them  |

## 2. Authentication, Session & Lesson Discovery Setup

WebGoat runs under a `/WebGoat` subpath on a local JVM/Spring Boot server and gates lesson functionality behind authenticated session state.

- **Why session consistency matters:** If ZAP loses its authenticated session mid-scan, active scan rules may hit login redirects or unauthenticated error responses instead of actual WebGoat lesson endpoints.
- **Configuring auth & session handling:** Proxy your browser through ZAP, log into WebGoat, open representative lessons, inspect the captured requests in **History**, and configure your context authentication, **Users**, and session management so ZAP reuses the valid session.
- **Verification & login/logout indicators:** Configure the context **Verification Strategy** against a protected `/WebGoat/...` endpoint so ZAP checks whether `200 OK` lesson/application content is returned versus a `302` redirect or login page.
- **Discovering dynamic lesson routes:** Seed traffic by browsing target lessons in the browser, then run both the standard **Spider** and **AJAX Spider** within the `WebGoat` context to surface additional routes and API calls.

## 3. Replication Steps

1. **Start Target & Seed Session:** Start WebGoat locally (e.g., `http://127.0.0.1:8080/WebGoat`), sign in through a ZAP-proxied browser, and open a few lessons to populate initial routes in **History** and **Sites**.
2. **Scope the Context:** Create a `WebGoat` context including `http://127.0.0.1:8080/WebGoat.*` and excluding `.*logout.*` (plus `.*reset.*` if you want to avoid resetting lesson state).
3. **Configure Auth, Session & Verification:** Set up your `WebGoat` context authentication/user, enable session tracking, and configure the verification strategy and login/logout indicators.
4. **Crawl & Active Scan:** Run the Spider and AJAX Spider scoped to the `WebGoat` context and user, verify `200 OK` on authenticated `/WebGoat/...` requests, and launch the active scan (starting with a single lesson subpath if full-app scanning is slow).
5. **Monitor Health & Logs:** Track response times, ZAP memory usage, and `zap.log` warnings/errors during active scanning.

## 4. Finding Triage & Validation Checklist

| Finding / Signal              | Endpoint / Context                                  | Validation & Triage Notes                                                                                                              |
| :---------------------------- | :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| **Lesson / API Input Flaws**  | Authenticated `/WebGoat/...` lesson & API routes    | Inspect the exact request and response in **History** to confirm parameters reach lesson logic and are not blocked or ignored.         |
| **Auth / Redirect Artifacts** | `/WebGoat/...` routes returning `302`, `401`, `403` | Confirm the testing request actually carried a valid authenticated session and did not hit a login redirect or access-denial response. |
| **Error & Stack Trace Noise** | Spring / application error responses                | Separate generic error pages or static/UI responses from genuine parameter-driven behavior before treating alerts as vulnerabilities.  |
| **Cross-Target Comparison**   | DVWA / Juice Shop vs. WebGoat findings              | Compare how ZAP handles Spring/lesson endpoints in WebGoat versus PHP forms (`user_token`) in DVWA or JWT tokens in Juice Shop.        |

## 5. Operational Watchouts

- **Session Expiration or Resets:** Watch for sudden `302` redirects to login or reset endpoints during spidering and active scanning.
- **JVM & Scan Load:** Local Java/Spring Boot instances plus ZAP active scans can experience higher latency or memory pressure under heavy concurrency; scope to smaller lesson paths or lower scan concurrency if responses slow down.
