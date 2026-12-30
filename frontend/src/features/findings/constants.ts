import type { FindingItem, FindingSeverity, FindingStatus } from "./types";

export const SEVERITY_ORDER: Record<FindingSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

export const STATUS_LABELS: Record<FindingStatus, string> = {
  open: "Open",
  triaged: "Triaged",
  false_positive: "False Positive",
  resolved: "Resolved",
};

export function createSeedFindings(baseUrl: string): FindingItem[] {
  const origin = baseUrl?.trim()
    ? baseUrl.trim().replace(/\/+$/, "")
    : "https://staging.example.com";
  return [
    {
      id: "f-101",
      title: "Broken Object Level Authorization on User Token Endpoint",
      severity: "critical",
      status: "open",
      engine: "nuclei",
      templateOrRuleId: "jwt-token-idor-exposure",
      method: "GET",
      endpointPath: "/api/v1/tokens",
      url: `${origin}/api/v1/tokens`,
      cwe: "CWE-639",
      cvss: 9.1,
      confidence: "high",
      evidence:
        "HTTP 200 returned session metadata when replaying token from secondary workspace context.",
      remediation:
        "Enforce per-user ownership checks and scope claims on /api/v1/tokens before serialization.",
      discoveredAt: "2026-12-29 07:48",
    },
    {
      id: "f-102",
      title: "Missing Anti-CSRF Token on Auth Form",
      severity: "high",
      status: "open",
      engine: "zap",
      templateOrRuleId: "10202",
      method: "POST",
      endpointPath: "/api/v1/auth/login",
      url: `${origin}/api/v1/auth/login`,
      cwe: "CWE-352",
      cvss: 7.4,
      confidence: "medium",
      evidence:
        "Form submission accepted without SameSite=Strict or per-request CSRF validation header.",
      remediation:
        "Require SameSite cookies and verify Origin/CSRF tokens on state-changing auth routes.",
      discoveredAt: "2026-12-29 07:42",
    },
    {
      id: "f-103",
      title: "X-Content-Type-Options Header Missing",
      severity: "low",
      status: "triaged",
      engine: "zap",
      templateOrRuleId: "10021",
      method: "GET",
      endpointPath: "/login",
      url: `${origin}/login`,
      cwe: "CWE-16",
      confidence: "high",
      evidence:
        "Response headers omitted nosniff directive on HTML document response.",
      remediation:
        "Set X-Content-Type-Options: nosniff across Nginx/Next.js response headers.",
      discoveredAt: "2026-12-29 07:35",
    },
    {
      id: "f-104",
      title: "Exposed OpenAPI Specification",
      severity: "info",
      status: "false_positive",
      engine: "nuclei",
      templateOrRuleId: "openapi-json-exposed",
      method: "GET",
      endpointPath: "/openapi.json",
      url: `${origin}/openapi.json`,
      confidence: "high",
      evidence:
        "Schema served publicly at /openapi.json during staging verification.",
      remediation:
        "Restrict schema endpoints behind internal network or auth policy if not intended public.",
      discoveredAt: "2026-12-29 07:30",
    },
  ];
}
