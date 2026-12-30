export type ReportFormat = "markdown" | "json" | "pdf_print";

export interface ReportFindingRow {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  cwe?: string;
  cvss?: number;
  endpointPath: string;
  summary: string;
  evidence: string;
  remediation: string;
  included: boolean;
}

export interface ReportConfig {
  title: string;
  clientName: string;
  assessorName: string;
  executiveSummary: string;
  includeMethodology: boolean;
  includeEvidence: boolean;
  includeRemediation: boolean;
}

export interface ReportWorkspaceProps {
  workspaceId: string;
  workspaceName?: string;
  targetUrl?: string;
}
