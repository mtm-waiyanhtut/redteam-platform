# OWASP ZAP Authenticated Scan Procedure (DVWA)

Reference procedure for running an authenticated OWASP ZAP scan against a local **DVWA** instance (`http://localhost:8081/dvwa`), handling form-based authentication and CSRF tokens (`user_token`), maintaining `PHPSESSID` and `security` cookie consistency, and triaging findings.

## 1. Environment & Configuration Summary

| Parameter                   | Value / Setting                                  | Notes                                                                                                    |
| :-------------------------- | :----------------------------------------------- | :------------------------------------------------------------------------------------------------------- |
| **Target**                  | `http://localhost:8081/dvwa`                     | Scoped local DVWA instance (`183` endpoints observed across `http://localhost:8081` run)                 |
| **Context Scope**           | Include `http://localhost:8081/dvwa.*`           | Exclude `http://localhost:8081/dashboard.*`, `http://localhost:8081/phpmyadmin.*`, and `.*logout.*`      |
| **Auth Mechanism**          | Form-based (`POST /dvwa/login.php`) + CSRF token | Maps `username`, `password`, and dynamic `user_token` from the login form response                       |
| **Session Management**      | Cookie-based (`PHPSESSID` + `security`)          | Keep a single active `PHPSESSID` and consistent `security` level (`low`, `medium`, `high`, `impossible`) |
| **Verification & Logouts**  | Protected route check (`200 OK` vs `302` login)  | Detect session drops when responses redirect to `login.php` or show login form markers                   |
| **Traffic & Scope Hygiene** | Strict context & exclusion rules                 | Prevents out-of-scope XAMPP pages and external CDNs/sites from polluting context scans and Insights      |

## 2. Authentication, CSRF Token & Session Setup

DVWA's `login.php` form includes a dynamic anti-CSRF token (`user_token`) alongside `username` and `password`.

- **Why `user_token` is required:** Replaying a static or stale `user_token` during ZAP form authentication or re-authentication can cause DVWA to reject the login request. ZAP must fetch the login page, extract a fresh `user_token` from the form HTML, and submit it with the user's credentials.
- **Form & User mapping:** Configure **Form-based Authentication** pointing to `http://localhost:8081/dvwa/login.php` (`POST`), map `username`, `password`, and `user_token` to the form parameters, and enable a **Users** entry with your DVWA credentials.
- **Session & `security` cookie consistency:** Use **Cookie-based Session Management** so `PHPSESSID` is tracked across requests. Avoid switching DVWA's `security` level or accumulating conflicting `PHPSESSID` values mid-scan so requests do not drift across security levels or stale sessions.
- **Verification & login/logout indicators:** Configure the context **Verification Strategy** against a protected DVWA page so ZAP recognizes valid authenticated responses (`200 OK` with DVWA content/navigation) versus logged-out or login-page responses (`302` redirect to `login.php` or login form fields).

## 3. Replication Steps

1. **Start Target & Verify Login:** Run DVWA locally (e.g., `http://localhost:8081/dvwa`), sign in once to confirm credentials and `user_token` behavior, and set your intended DVWA `security` level.
2. **Configure Context Scope:** Create a `DVWA` context including `http://localhost:8081/dvwa.*` and excluding `/dashboard.*`, `/phpmyadmin.*`, and `.*logout.*`.
3. **Configure Auth, CSRF, Session & Verification:** Set up form-based authentication (`username`, `password`, `user_token`), enable the authenticated user, select cookie-based session management, and configure the verification strategy and login/logout indicators.
4. **Crawl & Active Scan:** Run the Spider (and AJAX Spider if needed) as the authenticated user, confirm `/dvwa/...` endpoints return `200 OK`, and run the active scan (scoped to a subpath if needed to reduce load).
5. **Monitor Health & Logs:** Watch response times, ZAP memory usage (`84%` peak observed in prior run), and `zap.log` warnings/errors (`89` errors and `341` warnings in prior run) during execution.

## 4. Finding Triage & Validation Checklist

| Finding / Signal                 | Endpoint / Context                                                    | Validation & Triage Notes                                                                                                                                |
| :------------------------------- | :-------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SQL Injection / Time-Based**   | `POST /dvwa/vulnerabilities/authbypass/change_user_details.php`       | Inspect JSON `POST` parameters (`id`, `surname`) and verify MySQL syntax/timing behavior against the exact request/response pair in **History**.         |
| **Reflected XSS / SQLi Leads**   | `/dvwa/vulnerabilities/view_source.php`, `/dvwa/vulnerabilities/csp/` | Manually verify whether input reflection or SQLi payloads reach executable/query sinks rather than source viewers, headers, or scanner heuristics.       |
| **Buffer Overflow Alert**        | `GET .../open_redirect/source/info.php?id=...`                        | A `500 Internal Server Error` (`Missing quote ID.`) triggered by a long string indicates PHP error handling, not a confirmed native buffer overflow.     |
| **Application Error Disclosure** | `/dvwa/instructions.php` and static/doc pages                         | High hit counts (such as matching `"Can't connect to local"` on documentation text) often represent false positives; inspect body context before acting. |
| **Session & Scope Drift**        | Mixed `PHPSESSID` / `security` values or `/dashboard/`                | Confirm which `PHPSESSID` and `security` cookie (`low` vs `impossible`) sent each request and filter out-of-scope `/dashboard/` or external host hits.   |

## 5. Operational Watchouts

- **Session & Security Level Drift:** Multiple `PHPSESSID` values or mixed `security=low` / `security=impossible` requests across a scan indicate inconsistent session or security state.
- **Memory & Log Pressure:** High ZAP memory usage (`84%` observed), slow responses (`43%` observed), and elevated `zap.log` errors/warnings (`89` errors, `341` warnings) can degrade scan reliability; scan smaller endpoint batches or tune concurrency/memory if needed.
