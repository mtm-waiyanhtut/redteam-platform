# RedTeam Platform (Phase 1) — UI/UX & Screen Specification

| Metadata            | Details                                                                                                                    |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------- |
| **Product**         | RedTeam Platform — Phase 1 (Website Security Scanner)                                                                      |
| **Target Audience** | UI/UX Designer & Product Designer                                                                                          |
| **Scope**           | **Phase 1 Only** (Web targets, scan execution, findings triage, AI triage review, reports, admin settings, and audit logs) |
| **Out of Scope**    | Phase 2 code/repository scanning, SAST/container/repo integrations, and scanner-tool investigation workflows               |

---

## 1. UX Principles & Global Shell

Phase 1 serves an internal security operations and triage team (roughly 10 users monitoring around 20 web targets). The interface should prioritize **scannable evidence, fast triage, clear safety guardrails, and low cognitive load**.

### Global Navigation & Chrome

#### Left Sidebar Navigation (Collapsible)

- **Dashboard** (`UI-06`)
- **Targets & Scope** (`UI-02`)
- **Scans** (`UI-03`)
- **Findings** (`UI-04`)
- **Reports** (`RPT-01`, `RPT-02`)
- **Audit Log** (`UI-07`)
- **Settings** (`UI-07` — _Admin-only or restricted view for standard users_)

#### Top Utility Bar

- **Active Scan Status Pill:** Shows how many scans are currently running; clicking takes the user straight to **Scans**.
- **Environment Safety Reminder:** Visual indicator whenever viewing or launching scans against **Production** versus **Staging**.
- **User & Role Menu:** Displays current user name, role badge (`Admin` or `User`), optional SSO badge (`OPT-07`), and **Log Out**.

#### Notifications & Alerts

- **Toast Notifications:** Non-blocking confirmations for scan queued/canceled, status updates, report exports, or alert triggers.
- **Inline Safety Banners:** Prominent callouts when working with **Production** targets or **Active** scan profiles.

### Core UX Guardrails

1. **Keep Severity and Confidence Separate:** Display vulnerability severity (`Critical`, `High`, `Medium`, `Low`, `Info`) and detection confidence (`Confirmed`, `Firm`, `Tentative`) as distinct badges so analysts can quickly tell confirmed issues from tentative or unverified leads.
2. **Make Production Safety Obvious:** Visually distinguish `Production` targets, default to `Passive` scanning, and require explicit confirmation before running active tests on production.
3. **Treat Crawled & AI Content as Untrusted:** Render HTTP evidence and AI outputs in isolated, safe code/text blocks so untrusted page content never executes scripts or breaks layout.

---

## 2. Screen-by-Screen Specification

### Screen 1: Login (`UI-01`, `OPT-07`)

**Goal:** Authenticate internal users cleanly and route them into the workspace.

- **Layout:** Centered single-card form on a clean neutral canvas with no sidebar or top utility bar.
- **Components:**
  - Platform title and **Phase 1 — Website Security Assessment** subtitle.
  - **Email** field and **Password** field (with show/hide toggle).
  - Primary **Sign In** button with loading spinner.
  - Optional **Sign in with SSO (OIDC)** button when SSO is enabled (`OPT-07`).
- **States:**
  - **Validation / Error:** Inline required-field messages and a single non-leaking error banner for invalid credentials or inactive/locked accounts.

---

### Screen 2: Dashboard (`UI-06`)

**Goal:** Provide a fast posture overview across targets, severities, and recent scans.

- **Layout:** Top KPI card row, middle two-column chart grid, and bottom compact scan/watchlist table.
- **Components:**
  - **KPI Cards (Clickable Filter Shortcuts):**
    - _Open Findings_ (with severity breakdown or badges for `Critical`, `High`, `Medium`, `Low`, `Info`).
    - _Monitored Targets_ (with `Staging` vs. `Production` split).
    - _Scans Activity_ (running, completed, failed counts).
    - _Findings Trend_ (change compared to the prior period).
  - **Chart 1 — Findings by Severity & Target:** Stacked or grouped bar chart by target and severity; clicking segments filters into **Findings**.
  - **Chart 2 — Findings Trend Over Time:** Line or area chart showing open, new, and fixed counts over a selectable time range.
  - **Recent Scans / High-Severity Watchlist Table:** Compact table displaying target name, environment badge, profile (`Passive` or `Active`), status, severity counts, and direct links to scan results or findings.
- **States:**
  - **Empty State:** Welcoming setup card with **Add Target** and **Run First Scan** actions when no targets or scans exist yet.

---

### Screen 3: Targets & Scope (`UI-02`)

**Goal:** Manage web targets, classify environments, verify ownership, define scan boundaries, and control active-test approvals.

- **Layout:** Top action bar (**+ Add Target**), filter/search bar (`All`, `Staging`, `Production`, `Verified`, `Pending Verification`), and a **Targets Table**. Selecting a target opens a **Target & Scope Drawer or Detail View**.
- **Targets Table Columns:**
  - **Target & URL:** Target name and base URL (e.g., `http://127.0.0.1:3000` or staging/prod URL).
  - **Environment:** `Staging` or `Production` badge.
  - **Ownership:** `Verified` (with method tag: `DNS TXT`, `File`, or `Meta Tag`) or `Unverified`.
  - **Profile & Approval:** Shows `Passive Only` or `Active Allowed (Approved)` plus schedule summary.
  - **Last Scan & Findings:** Last run timestamp, status badge, and open finding severity summary.
  - **Actions:** `Configure Scope`, `Verify Ownership`, `Launch Scan`, `Edit`, `Delete` (with confirmation).
- **Add / Edit Target & Scope Modal or Drawer:**
  - **Target Details:** Target label, base URL, and environment (`Staging` or `Production`).
  - **Ownership Verification:** Method selector (`DNS TXT`, `Verification File`, `HTML Meta Tag`), generated token/instructions with **Copy** button, and **Verify Now** check with status badge.
  - **Scope Boundaries:** Allowed domains/subdomains, **Excluded Paths** (such as logout or destructive routes) with add/remove controls, allowed HTTP methods / scope expiration (if applicable), and crawler/request caps (max depth, max pages, max requests, per-host rate limit).
  - **Authentication & Test Accounts (Optional):** Auth type (`None`, `Form Login`, `Cookie`, `Bearer Token`), login/token inputs (masked/write-only), excluded logout paths, and optional test accounts for auth/authorization checks.
  - **Production Active-Test Approval:** Passive-by-default indicator; for `Production`, an explicit **Approve Active Tests** control with a warning note, optional testing window, and audit reason.

---

### Screen 4: Scans (`UI-03`, `OPT-06`)

**Goal:** Launch scans, monitor live progress, cancel safely, and review scan history.

- **Layout:** Top **Launch Scan** trigger/panel and **Active Scans** live progress cards, followed by filter pills (`All`, `Running`, `Queued`, `Completed`, `Failed`, `Canceled`) and the **Scan History Table**.
- **Launch Scan Modal or Slide-Over:**
  - **Target Selector:** Lists targets with environment badge and ownership/approval status.
  - **Scan Profile:** `Passive` vs. `Active` with plain-language descriptions (gated/disabled for unapproved `Production` targets).
  - **Run Options:** Rate limit / cap summary, optional check toggles (such as SPA crawl or API spec import if enabled), and **Start Scan** (or schedule option).
- **Live Scan Progress Card / Bar:**
  - Target name, profile badge, elapsed time, and current phase (_Crawling_, _Passive Checks_, _Active Checks_, _AI Triage_).
  - Live counters: pages crawled, requests sent vs. cap, findings found, and circuit-breaker/error indicator.
  - **Cancel Scan** button with confirmation and immediate transition to `Canceling` then `Canceled`.
- **Scan History Table Columns:**
  - **Scan & Target:** Scan identifier, target name, and environment badge.
  - **Profile & Trigger:** `Passive` or `Active`, plus trigger source (`Manual`, `Scheduled`, `Webhook`).
  - **Status:** `Queued`, `Running`, `Completed`, `Failed`, or `Canceled`.
  - **Timing & Coverage:** Duration, timestamps, pages crawled, and checks run.
  - **Findings:** Severity counts (`Critical`, `High`, `Medium`, `Low`, `Info`).
  - **Actions:** `View Findings`, `Export / Report` (`RPT-01`, `RPT-02`), `Re-run`, and `Cancel` (when active).

---

### Screen 5: Findings (`UI-04`)

**Goal:** Search, filter, bulk-triage, and inspect discovered web vulnerabilities.

- **Layout:** Filter and search toolbar at top, contextual **Bulk Action Bar** when rows are selected, and full-width **Findings Table**.
- **Filter & Sort Controls:**
  - **Search Input:** Search by title, URL, parameter, or CWE.
  - **Filters:** `Severity` (`Critical`, `High`, `Medium`, `Low`, `Info`), `Confidence` (`Confirmed`, `Firm`, `Tentative`), `Status` (`Open`, `Fixed`, `Accepted`, `False Positive`), `Category / Check`, and `Target` / `Scan`.
  - **Sort:** Newest, Highest Severity, Highest Confidence, Target, or Status.
- **Bulk Action Bar (Shown When Rows Are Selected):**
  - Selected item count, bulk status action (`Mark Fixed`, `Mark False Positive`, `Accept Risk`, `Reopen`), optional note field, and **Clear Selection**.
- **Findings Table Columns:**
  - Checkbox for multi-select triage.
  - **Severity Badge** and separate **Confidence Badge**.
  - **Finding & CWE:** Title plus CWE / OWASP reference.
  - **Location:** HTTP method, URL/path, and affected parameter or injection point.
  - **Target:** Target name and `Staging` / `Production` badge.
  - **Status:** Inline status selector or badge (`Open`, `Fixed`, `Accepted`, `False Positive`).
  - **Activity:** First seen date, last seen date, and occurrence count.
  - **Action:** Opens **Finding Detail** (`UI-05`).

---

### Screen 6: Finding Detail & Evidence (`UI-05`)

**Goal:** Inspect technical evidence and AI triage, update finding status, and trigger AI re-analysis.

- **Layout:** Header bar at top with a two-column workspace below (left: HTTP evidence & AI triage; right: triage controls & lifecycle history).
- **Header Bar:**
  - Back link to **Findings**, finding title, distinct **Severity** and **Confidence** badges, CWE/OWASP tags, **Status** dropdown (`Open`, `Fixed`, `Accepted`, `False Positive`), and **Re-Analyze with AI** button.
- **Left Column — Evidence & AI Triage:**
  - **Target & Endpoint Summary:** Base URL, HTTP method, full URL/path, and parameter/attack point.
  - **HTTP Evidence Viewer:** Tabs for `Request`, `Response`, and `Highlight / Diff` in a monospace container with sensitive headers/tokens (`Cookie`, `Authorization`, secrets) masked, highlighted matches/canaries, and a **Copy Evidence** button.
  - **AI Triage Panel (`AI-01`–`AI-04`):** Plain-language explanation, risk impact & AI confidence note, recommended remediation steps, and a safety note that evidence is redacted and untrusted web content is isolated.
- **Right Column — Triage & History:**
  - **Status & Triage Note Card:** Update status, enter triage/resolution notes, and save to the audit log.
  - **Lifecycle Metadata:** First seen, last seen, scan count, and finding fingerprint/check ID.
  - **Status History Timeline:** Chronological log of status changes, notes, timestamps, and actors.

---

### Screen 7: Reports (`RPT-01`, `RPT-02`)

**Goal:** Generate and download `JSON`, `CSV`, and `PDF` assessment reports.

- **Layout:** Report builder card at the top and a **Generated Reports** table below.
- **Report Generator Controls:**
  - **Scope Selection:** Choose target, scan, or filtered finding set.
  - **Format Selector:** `PDF Assessment Report`, `JSON Export`, or `CSV Export`.
  - **PDF Options (`RPT-02`):** Toggle executive summary, severity breakdown, crawl/check coverage metrics, scan limitations, and redacted evidence excerpts.
  - **Generate** button with progress state.
- **Generated Reports Table:**
  - File name, format badge (`PDF`, `JSON`, `CSV`), target/scan scope, creator, timestamp, and **Download** button.

---

### Screen 8: Settings & Audit Log (`UI-07`, `FND-03`–`FND-05`)

**Goal:** Configure LLM settings, scan profiles and schedules, user accounts (Admin), and review the audit log.

- **Layout:** Tabbed or sectioned view covering **LLM Configuration**, **Scan Profiles & Schedules**, **Users & Roles** (Admin), and **Audit Log**.
- **LLM Configuration (`AI-01`, `FND-05`):**
  - API format (`OpenAI-compatible` or `Anthropic`), **Base URL**, **Model Name**, and write-only **API Key** input (displays _Configured_ badge without revealing stored keys; includes _Replace Key_).
  - **Test Connection** button with clear pass/fail feedback.
- **Scan Profiles & Schedules (`WSC-06`, `WSC-07`):**
  - Configure `Passive` and `Active` defaults (rate limits, request caps, check groups) and recurring scan schedules (target, cadence/cron, profile, enabled toggle).
- **Users & Roles — Admin (`FND-03`):**
  - User table (`Name`, `Email`, `Role: Admin | User`, `Status: Active | Disabled`), **+ Create / Invite User** modal, role switcher, and account enable/disable actions.
- **Audit Log (`FND-04`):**
  - Filterable table by **Action Type**, **Actor**, **Entity / Target**, and **Date Range**, with expandable rows or a detail drawer showing before/after details.

---

## 3. Standard Modals, Drawers & Popovers

| Pattern                            | When It Appears                                                                                          | Key Contents & Behavior                                                                                                                                                    |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Confirmation Modal**             | Deleting a target, canceling a running scan, disabling a user, or approving active tests on `Production` | Clear title, plain-English risk/consequence message, target/item name, optional reason/note field, **Cancel**, and **Confirm** (styled for primary or destructive action). |
| **Slide-Over Drawer**              | Editing target scope, viewing live scan details, or inspecting an audit log entry                        | Keeps underlying table context visible behind a subtle backdrop; supports `Esc` and close (`×`).                                                                           |
| **Info Popover / Tooltip**         | Clicking or hovering `?` icons on `Confidence`, `Passive vs. Active`, `Soft-404`, or `Circuit Breaker`   | Brief 1–2 sentence explanation without blocking the screen.                                                                                                                |
| **AI Re-Analyze Popover / Status** | Triggering **Re-analyze** on an existing finding                                                         | Shows run status with current LLM configuration and notifies on completion.                                                                                                |

---

## 4. Designer Handoff Checklist

- [ ] Define color and badge tokens for **Severity**, **Confidence**, **Environment** (`Staging` vs. `Production`), and **Scan / Finding Statuses**.
- [ ] Design **Desktop (1280px–1440px+)** primary views and **Tablet / Compact (1024px)** adaptations for tables and the split Finding Detail screen.
- [ ] Include **Empty**, **Loading / Skeleton**, **Error**, **Restricted (`User` vs. `Admin`)**, and **Masked / Redacted** states for every relevant screen.
- [ ] Keep navigation, labels, and flows strictly scoped to **Phase 1 website scanning** (no repo, Git, SAST, or container screens).
