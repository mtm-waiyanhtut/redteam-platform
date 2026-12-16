# OWASP ZAP Authenticated Scan Procedure (OWASP Juice Shop)

Reference procedure for running an authenticated OWASP ZAP scan against a local OWASP Juice Shop instance (`http://localhost:3000`), managing JWT session tokens, monitoring session health, and triaging findings.

## 1. Environment & Configuration Summary

| Parameter                  | Value / Setting                              | Notes                                                                                              |
| :------------------------- | :------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| **Target**                 | `http://localhost:3000`                      | Scoped local OWASP Juice Shop instance (`349` endpoints discovered)                                |
| **ZAP Version**            | ZAP 2.17.1                                   | Monitor `zap.log` and JVM memory usage during active scans                                         |
| **Auth Mechanism**         | JWT (`Bearer` header + `token` cookie)       | Extracted from `json.authentication.token` via session script                                      |
| **Session Poll Target**    | `/profile` (`http://localhost:3000/profile`) | Polled every **60 seconds** to verify authenticated session state                                  |
| **Response Match Pattern** | `\QBlocked illegal activity\E`               | Literal regex match (`\Q...\E`) to flag blocked/illegal-activity responses                         |
| **Browser Isolation**      | Dedicated profile / strict scope             | Prevents external domains (`azureedge.net`, `cloud.microsoft`, `bing.com`) from polluting Insights |

## 2. Session Management Script

Load this script in ZAP to extract `json.authentication.token` from login responses, store it in the ZAP session and global script variables (`juiceshop.token`), clear stale identifiers when needed, and attach both the `Authorization: Bearer <token>` header and `token` cookie to outgoing requests.

```javascript
var COOKIE_TYPE = org.parosproxy.paros.network.HtmlParameter.Type.cookie;
var HtmlParameter = Java.type("org.parosproxy.paros.network.HtmlParameter");
var ScriptVars = Java.type("org.zaproxy.zap.extension.script.ScriptVars");

function extractWebSession(sessionWrapper) {
  try {
    var body = sessionWrapper.getHttpMessage().getResponseBody().toString();
    if (!body) {
      return;
    }
    var json = JSON.parse(body);
    if (json && json.authentication && json.authentication.token) {
      var token = json.authentication.token;
      sessionWrapper.getSession().setValue("token", token);
      ScriptVars.setGlobalVar("juiceshop.token", token);
    }
  } catch (e) {
    // Ignore non-JSON or unexpected responses
  }
}

function clearWebSessionIdentifiers(sessionWrapper) {
  var headers = sessionWrapper.getHttpMessage().getRequestHeader();
  headers.setHeader("Authorization", null);
  ScriptVars.setGlobalVar("juiceshop.token", null);
}

function processMessageToMatchSession(sessionWrapper) {
  var token = sessionWrapper.getSession().getValue("token");
  if (token === null) {
    print("JS mgmt script: no token");
    return;
  }
  var cookie = new HtmlParameter(COOKIE_TYPE, "token", token);
  var msg = sessionWrapper.getHttpMessage();
  msg.getRequestHeader().setHeader("Authorization", "Bearer " + token);
  var cookies = msg.getRequestHeader().getCookieParams();
  cookies.add(cookie);
  msg.getRequestHeader().setCookieParams(cookies);
}

function getRequiredParamsNames() {
  return [];
}

function getOptionalParamsNames() {
  return [];
}
```

## 3. Replication Steps

1. **Start Target & Authenticate:** Run OWASP Juice Shop locally on `http://localhost:3000` and sign in with a test account to confirm token issuance (`json.authentication.token`).
2. **Scope the Target:** Create a ZAP Context restricted to `http://localhost:3000` and use a dedicated browser profile so unrelated external traffic stays out of scope and Insights.
3. **Enable Session Script:** Add and enable the session management script above so ZAP captures and injects the `Bearer` header and `token` cookie across authenticated requests.
4. **Configure 60s Poll & Pattern Check:** Set `/profile` polling at **60-second** intervals for session continuity and configure the `\QBlocked illegal activity\E` pattern check (`\Q...\E` quotes literal text in regular expressions).
5. **Crawl & Active Scan:** Exercise authenticated routes (`/profile`, `/api/Users`, `/rest/user/login`, search, redirects), run the active scan, and monitor memory usage plus `zap.log` warnings/errors.

## 4. Finding Triage & Validation Checklist

| Finding / Signal             | Endpoint / Context                                                   | Validation & Triage Notes                                                                                                                                                             |
| :--------------------------- | :------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Reflected XSS**            | `POST /profile` (`email`)                                            | Verified reflection into `<img src="javascript:alert(1);">` and CSP header even when the form input was `disabled` in HTML.                                                           |
| **Open Redirects**           | `/redirect?to=...`                                                   | `External Redirect` and `Off-site Redirect` represent the same redirect sink tested with different payloads; deduplicate by root cause.                                               |
| **SQL Injection (Low)**      | `POST /rest/user/login`                                              | `'` triggered a `500` error with `SQLITE_ERROR` / `SELECT * FROM Users ...`; treat as a valid lead requiring targeted verification.                                                   |
| **Format String / JSON XSS** | `500 Blocked illegal activity`, `GET /api/Users`                     | Check actual response context: `500` block text is application rejection rather than format-string execution, and `application/json` is not HTML.                                     |
| **Headers, Storage & Leaks** | Responses / `localStorage` / `/rest/admin/application-configuration` | Review weak CSP directives (`unsafe-eval`, `unsafe-inline`), `Access-Control-Allow-Origin: *`, tokens in `localStorage`, `sid` in query strings, internal IPs, and stack-trace paths. |

## 5. Operational Watchouts

- **High Auth Failure Rate:** Investigate if authentication failures spike in Insights (stale tokens, login errors, or scan load).
- **Memory & Log Pressure:** High JVM memory utilization (`~92%` observed) alongside `zap.log` errors/warnings can degrade scan reliability; tune JVM heap size and scan concurrency if needed.
