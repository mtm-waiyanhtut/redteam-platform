import type { ReportConfig, ReportFindingRow } from "./types";

export function createInitialReportConfig(
  workspaceName?: string,
  targetUrl?: string,
): ReportConfig {
  const scope = targetUrl?.trim() || "https://staging.example.com";
  return {
    title: `${workspaceName?.trim() || "Web Application"} Security Assessment`,
    clientName: workspaceName?.trim() || "Target Organization",
    assessorName: "RedTeam Platform",
    executiveSummary: `Automated and analyst-assisted assessment performed against ${scope}. Key risks center on object-level authorization enforcement and session hardening on authentication endpoints.`,
    includeMethodology: true,
    includeEvidence: true,
    includeRemediation: true,
  };
}

export function createSeedReportFindings(): ReportFindingRow[] {
  return [
    {
      id: "f-101",
      title: "Broken Object Level Authorization on User Token Endpoint",
      severity: "critical",
      cwe: "CWE-639",
      cvss: 9.1,
      endpointPath: "/api/v1/tokens",
      summary:
        "Confirmed cross-tenant token enumeration without tenant-bound subject verification.",
      evidence:
        "HTTP 200 returned session metadata when replaying token from secondary workspace context.",
      remediation:
        "Enforce per-user ownership checks and scope claims on /api/v1/tokens before serialization.",
      included: true,
    },
    {
      id: "f-102",
      title: "Missing Anti-CSRF Token on Auth Form",
      severity: "high",
      cwe: "CWE-352",
      cvss: 7.4,
      endpointPath: "/api/v1/auth/login",
      summary:
        "Form submission accepted without SameSite=Strict or per-request CSRF validation header.",
      evidence:
        "POST /api/v1/auth/login succeeded without CSRF token header when cookies were attached.",
      remediation:
        "Require SameSite=Strict cookies and verify Origin/CSRF tokens on state-changing auth routes.",
      included: true,
    },
    {
      id: "f-103",
      title: "X-Content-Type-Options Header Missing",
      severity: "low",
      cwe: "CWE-16",
      endpointPath: "/login",
      summary:
        "Response headers omitted nosniff directive on HTML document response.",
      evidence: "Header X-Content-Type-Options not present on GET /login.",
      remediation:
        "Set X-Content-Type-Options: nosniff across reverse proxy / Next.js response headers.",
      included: false,
    },
  ];
}

export function buildMarkdownReport(
  config: ReportConfig,
  targetUrl: string,
  findings: ReportFindingRow[],
): string {
  const included = findings.filter((f) => f.included);
  const lines: string[] = [
    `# ${config.title}`,
    "",
    `- **Target:** ${targetUrl}`,
    `- **Client:** ${config.clientName}`,
    `- **Assessor:** ${config.assessorName}`,
    `- **Generated:** ${new Date().toISOString().slice(0, 10)}`,
    `- **Included Findings:** ${included.length}`,
    "",
    "## Executive Summary",
    config.executiveSummary,
    "",
  ];

  if (config.includeMethodology) {
    lines.push(
      "## Methodology",
      "1. Scope verification and target configuration.",
      "2. Discovery via OWASP ZAP Spider & AJAX Spider.",
      "3. Passive/Active scanning with OWASP ZAP and template sweeps with Nuclei.",
      "4. Analyst & AI-assisted false-positive triage.",
      "",
    );
  }

  lines.push("## Findings", "");
  if (included.length === 0) {
    lines.push("_No findings selected for this report._");
  } else {
    included.forEach((f, idx) => {
      lines.push(
        `### ${idx + 1}. ${f.title} (${f.severity.toUpperCase()})`,
        `- **Endpoint:** \`${f.endpointPath}\``,
        f.cwe ? `- **CWE:** ${f.cwe}` : "",
        f.cvss !== undefined ? `- **CVSS:** ${f.cvss}` : "",
        "",
        f.summary,
        "",
      );
      if (config.includeEvidence) {
        lines.push("**Evidence**", "```text", f.evidence, "```", "");
      }
      if (config.includeRemediation) {
        lines.push("**Remediation**", f.remediation, "");
      }
    });
  }

  return lines.filter((line) => line !== undefined).join("\n");
}
