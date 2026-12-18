# Introduction to Nuclei: A Beginner's Guide

> **TL;DR:** Nuclei is a fast, template-driven security scanner. Instead of crawling an entire website and guessing what to attack, it runs a library of **YAML recipe cards (templates)** and reports every check that matches.

---

## 1. What Is Nuclei?

**Nuclei** is a fast, open-source vulnerability scanner created by ProjectDiscovery. It checks websites, APIs, and network services for:

- Known vulnerabilities (CVEs)
- Exposed files and dashboards (e.g., `/api-docs/swagger.json`, `/.well-known/security.txt`)
- Security misconfigurations
- Technology fingerprints and headers

---

## 2. How Does Nuclei Work?

Think of Nuclei as a robot holding a stack of thousands of **recipe cards**:

1. **You give it a target** (e.g., `http://127.0.0.1:3000`).
2. **Each recipe card (template) tells the robot:**
   - What request to send (e.g., `GET /api-docs/swagger.json`)
   - What clue to look for in the reply (e.g., HTTP `200` + specific text)
   - What useful detail to pull out if it matches (e.g., an email or header value)
3. **The robot fires those checks in parallel** and prints **every recipe card that matched**.

> **Important:** If none of the templates see their exact clue on your target, Nuclei prints `No results found`—even if the website still has real bugs that no template checks for.

---

## 3. What Are Templates?

A **template** is a human-readable `.yaml` file that defines one specific check. Most HTTP templates have four parts:

| Section                       | Purpose                                                                                                                                             |
| :---------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`id` & `info`**             | The check's unique name, description, severity (`info`, `low`, `medium`, `high`, `critical`), and searchable tags (`cve`, `exposure`, `misconfig`). |
| **`http`**                    | The HTTP method, paths, headers, or payloads to send. `{{BaseURL}}` automatically fills in your target URL.                                         |
| **`matchers`**                | The rule that decides whether the check "hit" (status code, keyword, regex, header, etc.).                                                          |
| **`extractors`** _(optional)_ | Pulls specific values out of a matching response (versions, emails, headers) and displays them next to the finding.                                 |

### Example Custom Template

```yaml
id: custom-juice-shop-baseline

info:
  name: Custom OWASP Juice Shop Baseline Check
  author: local-lab
  severity: info
  description: Checks the root response for an OWASP Juice Shop signature and extracts the X-Recruiting header.
  tags: custom,juice-shop,lab

http:
  - method: GET
    path:
      - "{{BaseURL}}/"

    matchers-condition: and
    matchers:
      - type: status
        status:
          - 200
      - type: word
        part: body
        words:
          - "OWASP Juice Shop"

    extractors:
      - type: kval
        part: header
        kval:
          - X-Recruiting
```

---

## 4. What Is the Output of Nuclei?

Nuclei does not build a crawler tree or interactive alert dashboard. Its output is simply **the list of templates that matched**, in whichever format you choose:

- **Plain Text (`-o results.txt`)** — One line per finding:
  ```text
  [template-id] [protocol] [severity] <matched-url> [extracted-values]
  ```
  _Example:_
  ```text
  [swagger-api] [http] [info] http://127.0.0.1:3000/api-docs/swagger.json [paths="/api-docs/swagger.json"]
  ```
- **JSON Lines (`-jsonl -o results.jsonl`)** — Machine-readable structured output for scripts, pipelines, or dashboards.
- **Markdown (`-markdown-export`) / SARIF (`-sarif-export`)** — Formatted exports for reports and CI/CD security tooling.

---

## 5. Nuclei vs. OWASP ZAP

| Feature           | Nuclei                                                                                          | OWASP ZAP                                                                                |
| :---------------- | :---------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| **Core Approach** | Template-driven checklist                                                                       | Crawler/spider + active parameter fuzzer                                                 |
| **Best At**       | Fast, repeatable checks for known CVEs, exposed files, misconfigurations, and custom signatures | Discovering routes/forms across an app and fuzzing parameters with full session tracking |
| **Auth Setup**    | Simple (pass a header/cookie with `-H` or `-secret-file`)                                       | Full browser/form/JWT/session-management setup required for authenticated crawling       |
| **Noise Level**   | Low — only reports explicit template matches                                                    | High — can generate hundreds of passive and active alert instances                       |

---

## 6. Why Community Templates Aren't Always Enough

Nuclei includes thousands of community templates (`nuclei -update-templates`), which are great for a baseline scan. Still, default templates have clear limits:

1. **Built for public software, not your unique app** — Community templates target widespread frameworks, known CVEs, and common exposures. They do not know the custom routes, naming conventions, or API structure of a bespoke website.
2. **Misses business logic & multi-step workflows** — Bugs like cart manipulation, broken role-based access control, or chained API calls depend on app-specific state that generic templates cannot understand.
3. **Single-Page Applications (SPAs)** — Modern JavaScript apps often return the same base HTML shell for many routes while running logic in client-side JS and APIs.
4. **Slow and noisy when run blindly** — Running 11,000+ templates against one target wastes time probing software your server does not even run.

---

## 7. Why Write Your Own Templates?

Writing custom `.yaml` templates turns Nuclei from a generic internet scanner into a targeted check suite for your own app:

- **Test app-specific endpoints:** Check your own API routes, auth headers, staging paths, or error responses that public templates will never know to request.
- **Automate regression testing:** Turn any fixed bug or exposure into a 20-line template and re-run it after every deploy in seconds.
- **Fast, focused scans:** A handful of custom templates (or filtered built-in tags/severities) finishes in seconds instead of minutes.
- **Fewer false positives:** You control the exact `matchers`, so you only get alerted when the precise conditions you care about are met.

---

## 8. Quick Start Commands

```powershell
# 1. Update built-in community templates
nuclei -update-templates

# 2. Run a baseline scan and save results to a text file
nuclei -u http://127.0.0.1:3000 -o baseline.txt

# 3. Filter by severity for faster, focused scans
nuclei -u http://127.0.0.1:3000 -severity medium,high,critical -o med_high.txt

# 4. Pass an authentication header (Bearer token or Cookie)
nuclei -u http://127.0.0.1:3000 -H "Authorization: Bearer YOUR_TOKEN" -o auth_scan.txt

# 5. Run a single custom YAML template
nuclei -u http://127.0.0.1:3000 -t .\custom-check.yaml
```
