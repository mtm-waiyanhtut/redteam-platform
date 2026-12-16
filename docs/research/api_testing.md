# API Testing & Parameter Pollution — Study Notes

## 1. API Reconnaissance & Attack Surface Discovery

To test an API effectively, map its **endpoints** (locations receiving requests for specific resources, e.g., `/api/books`, `/api/books/mystery`) and determine:

- Required and optional input parameters.
- Accepted HTTP methods and media/content types.
- Rate limits and authentication mechanisms.

### Discovering & Using API Documentation

- **Documentation types:** Human-readable (guides, examples for developers) vs. machine-readable (structured JSON/YAML/XML for automation/validation).
- **Finding hidden docs:** Crawl with **Burp Scanner**, browse manually, or brute-force common paths with **Burp Intruder**:
  - Common doc paths: `/api`, `/swagger/index.html`, `/openapi.json`
  - **Path traversal / base-path walking:** If you see `/api/swagger/v1/users/123`, also check `/api/swagger/v1`, `/api/swagger`, and `/api`.
- **Parsing & testing machine-readable specs:** Audit OpenAPI/JSON/YAML specs with **Burp Scanner**, **OpenAPI Parser BApp**, **Postman**, or **SoapUI**.

### Finding Endpoints, Methods, Content Types & Hidden Parameters

Even with documentation, browse and inspect live traffic because docs may be outdated:

| Target                | Techniques & Burp Tools                                                                                                                                                                                                                                                                                     |
| :-------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Endpoints**         | • Look for URL patterns like `/api/`.<br>• Extract endpoints from JavaScript files via **Burp Scanner**, **JS Link Finder BApp**, or manual JS review.<br>• Fuzz sibling actions with **Burp Intruder** (e.g., `/api/user/update` $\rightarrow$ `/delete`, `/add`) using industry + app-specific wordlists. |
| **HTTP Methods**      | • Test `GET`, `POST`, `PATCH`, `PUT`, `DELETE`, `OPTIONS` using Burp Intruder's built-in HTTP verbs list.<br>• _Tip:_ Test against low-priority objects to avoid breaking critical data.                                                                                                                    |
| **Content Types**     | • Swap `Content-Type` and body format (e.g., JSON $\leftrightarrow$ XML using **Content type converter BApp**) to trigger verbose errors, bypass defenses, or hit weaker parsers (e.g., XML).                                                                                                               |
| **Hidden Parameters** | • **Burp Intruder** (custom/common parameter wordlists).<br>• **Param miner BApp** (guesses up to 65,536 scoped parameter names per request).<br>• **Content discovery** tool for unlinked parameters/content.                                                                                              |

---

## 2. Mass Assignment (Auto-Binding)

**Mass assignment** occurs when frameworks automatically bind incoming request parameters directly to internal object fields, exposing unintended properties.

1. **Identify candidate fields:** Compare object fields returned by `GET` responses against modifiable fields in `PUT`/`PATCH` requests:
   ```json
   // GET /api/users/123 response reveals extra fields:
   {
     "id": 123,
     "name": "John Doe",
     "email": "john@example.com",
     "isAdmin": "false"
   }
   ```
2. **Test behavior with valid vs. invalid types:**
   - Send `"isAdmin": false` (matching expected type) vs. `"isAdmin": "foo"` (invalid type). A different response/error for `"foo"` indicates the parameter is being parsed/bound.
3. **Exploit:** Submit `"isAdmin": true` in the `PATCH` payload and check if admin privileges are granted.

---

## 3. Server-Side Parameter Pollution (SSPP)

**Server-side parameter pollution** occurs when user input is embedded into a server-side request to an internal API without proper encoding—allowing attackers to truncate, inject, or override parameters. _(Distinct from client-side/WAF HPP and server-side prototype pollution)._

### A. Query String SSPP

Inject URL-encoded query syntax characters (`%23` for `#`, `%26` for `&`, `=`):

| Technique              | Front-End Input             | Resulting Internal API Request                            | Effect                                                                                                                                                                    |
| :--------------------- | :-------------------------- | :-------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Truncate query**     | `?name=peter%23foo`         | `/users/search?name=peter#foo&publicProfile=true`         | Cuts off trailing server-added parameters (`#` must be URL-encoded so the browser doesn't treat it as a fragment).                                                        |
| **Inject parameter**   | `?name=peter%26email=foo`   | `/users/search?name=peter&email=foo&publicProfile=true`   | Adds new valid or probe parameters to alter internal API behavior.                                                                                                        |
| **Override parameter** | `?name=peter%26name=carlos` | `/users/search?name=peter&name=carlos&publicProfile=true` | Behavior depends on back-end stack:<br>• **PHP:** Last value (`carlos`)<br>• **ASP.NET:** Concatenates (`peter,carlos`)<br>• **Node.js / Express:** First value (`peter`) |

### B. REST Path SSPP

When user input becomes part of a REST URL path (e.g., `GET /edit_profile.php?name=peter` $\rightarrow$ `GET /api/private/users/peter`), test URL-encoded path traversal:

- Input: `name=peter%2f..%2fadmin` $\rightarrow$ Internal request: `GET /api/private/users/peter/../admin` (resolves to `/api/private/users/admin` if normalized).

### C. Structured Data Format SSPP (JSON / XML)

Occurs when unencoded user input is interpolated into server-side JSON/XML requests (or stored and later embedded into JSON/XML responses):

- **Form input $\rightarrow$ JSON:**
  - Input: `name=peter","access_level":"administrator`
  - Internal JSON: `{"name":"peter","access_level":"administrator"}`
- **JSON input $\rightarrow$ JSON:**
  - Input: `{"name": "peter\",\"access_level\":\"administrator"}`
  - Decoded & interpolated internal JSON: `{"name":"peter","access_level":"administrator"}`

### Automated Detection Tools

- **Burp Scanner:** Flags _Suspicious input transformation_ issues for manual follow-up.
- **Backslash Powered Scanner BApp:** Classifies inputs as _boring_, _interesting_, or _vulnerable_ to guide manual SSPP testing.

---

## 4. API & SSPP Prevention Checklist

- **Lock down & maintain docs:** Restrict access to private API documentation; keep docs accurate and updated.
- **Restrict methods, types & versions:** Enforce an allowlist of HTTP methods, validate `Content-Type` on requests/responses, return generic errors, and apply controls across **all** API versions (including legacy/non-production).
- **Prevent mass assignment:** Explicitly **allowlist** user-updatable properties and **blocklist** sensitive internal fields (like `isAdmin`, `id`).
- **Prevent SSPP:** Use a strict character allowlist for unencoded characters, properly encode all other user input before embedding it into internal requests/responses, and validate expected data structure and format.
