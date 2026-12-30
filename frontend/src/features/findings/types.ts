export type FindingSeverity = "critical" | "high" | "medium" | "low" | "info";
export type FindingStatus = "open" | "triaged" | "false_positive" | "resolved";
export type FindingEngine = "zap" | "nuclei";

export interface FindingItem {
  id: string;
  title: string;
  severity: FindingSeverity;
  status: FindingStatus;
  engine: FindingEngine;
  templateOrRuleId: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  endpointPath: string;
  url: string;
  cwe?: string;
  cvss?: number;
  confidence: "high" | "medium" | "low";
  evidence: string;
  remediation: string;
  discoveredAt: string;
}

export interface FindingsWorkspaceProps {
  workspaceId: string;
  targetUrl?: string;
}
