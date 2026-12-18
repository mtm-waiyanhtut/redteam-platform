# Phase 1 Web Security Scanner — Tool Investigation & Architecture Options

**Date:** December 2026  
**Scope:** Phase 1 Investigation (`INV-W2` / `INV-W3` / `INV-W5`)  
**Tools Evaluated:** OWASP ZAP, Nuclei, Nikto, Wapiti  
**Reference:** `RedTeam_Platform_InHouse_Estimate.xlsx`

---

## 1. Architecture Options at a Glance

Before diving into the details, here are the three viable ways to build Phase 1:

| Option       | Core Approach                      | Wrapped Tools                            | Est. Effort vs. Estimate Baseline                      | Best When…                                                                                |
| :----------- | :--------------------------------- | :--------------------------------------- | :----------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| **Option A** | **ZAP-Only Wrapper**               | OWASP ZAP                                | ~35–40 person-days less than custom build              | Speed and minimal moving parts are the top priority.                                      |
| **Option B** | **Hybrid Wrapper _(Recommended)_** | OWASP ZAP + Nuclei                       | ~30–35 person-days less than custom build              | You want strong DAST coverage _plus_ fast CVE/misconfig checks without duplicate engines. |
| **Option C** | **Custom Python Core**             | None required (ZAP optional cross-check) | Full baseline (59.5 person-days for `WSC-01`–`WSC-21`) | Full code ownership, zero Java/GPL dependencies, and deep learning are the top priority.  |

> **Recommendation:** **Option B (ZAP + Nuclei behind a custom Python control plane).** Drop **Nikto** and **Wapiti** completely to avoid duplication and maintenance overhead.

---

## 2. Direct Answers to Key Questions

- **Can we wrap all four tools as one project?**  
  Technically yes, but it is **not recommended**. Wrapping all four multiplies adapter maintenance, authentication setup, scope enforcement, and deduplication work without adding meaningful unique coverage.
- **What happens to duplicated features?**  
  We drop redundant engines instead of running overlapping checks. All four tools touch headers, server info disclosure, and basic misconfigurations in some form.
- **Can OWASP ZAP do all the work alone?**  
  For traditional DAST (crawling, auth, passive/active checks, API specs), ZAP comes closest. However, it is heavier (Java runtime), slower at targeted CVE/exposure bursts than Nuclei, and still needs an in-house control plane for scope safety, approval gates, finding deduplication, AI triage, and reporting.

---

## 3. Tool Comparison & Overlap Matrix

| Tool          | Primary Strength                                                                                         | How It Wraps                                                             | Overlap / Limitations                                                                             | Verdict                         |
| :------------ | :------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ | :------------------------------ |
| **OWASP ZAP** | Broad DAST: traditional + AJAX crawling, authenticated flows, passive/active scanning, OpenAPI/GraphQL   | Daemon / REST API or Automation Framework YAML → JSON report             | Heavy Java footprint; overlaps with Wapiti on crawling/injection and Nikto on basic server checks | **Keep** (Core DAST Engine)     |
| **Nuclei**    | Fast, deterministic YAML templates: CVEs, exposed files/panels, misconfigurations, optional `-dast` mode | CLI subprocess → JSONL output + pinned template version                  | Not a standalone crawler; overlaps with Nikto on exposure/misconfig checks                        | **Keep** (Fast Template Engine) |
| **Wapiti**    | Black-box form/parameter crawling with toggleable injection modules                                      | CLI subprocess → JSON output                                             | Heavily overlaps with ZAP's crawler and active scanner; smaller ecosystem                         | **Drop**                        |
| **Nikto**     | Legacy web-server, CGI, and outdated-banner checks                                                       | CLI subprocess (runs much cleaner on Linux/WSL than native Windows Perl) | Highest overlap with Nuclei templates and ZAP passive checks; noisy on modern SPAs                | **Drop**                        |

---

## 4. What Must Stay In-House (Never Outsource to a Wrapper)

Regardless of whether **Option A** or **Option B** is chosen, the following layers should remain **100% custom Python + React**:

1. **Scope & SSRF Gatekeeper:** Domain allowlists, private/internal/metadata IP blocking, redirect validation, and DNS pinning.
2. **Production Safety & Approvals:** Passive-by-default on production environments, explicit approval flag for active scans, rate limits, immediate cancel, and audit logging.
3. **Unified Finding Model & Deduplication:** Normalize tool outputs into a single schema (severity, confidence, CWE/OWASP, URL pattern, parameter) with masked request/response evidence.
4. **AI Triage & Reporting:** Redact secrets before sending evidence to the LLM, filter false positives, and generate clean PDF/JSON/CSV reports.
5. **Web UI:** Modular workspace, target/scope management, scan history, and finding triage workflows.
