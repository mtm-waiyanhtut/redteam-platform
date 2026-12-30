export type ScanEngine = "zap" | "nuclei";
export type ZapPhaseKey = "spider" | "ajax-spider" | "passive" | "active";
export type JobStatus =
  | "queued"
  | "running"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled";
export type SitemapViewMode = "folder" | "graph";

export interface ScanJob {
  id: string;
  label: string;
  engine: ScanEngine;
  phase?: ZapPhaseKey;
  status: JobStatus;
  progress: number; // 0-100
  requestsSent: number;
  findingsCount: number;
  retries: number;
  elapsedSec: number;
  scheduledFor?: string;
}

export interface ScanLogEntry {
  id: string;
  timestamp: string;
  engine: ScanEngine;
  level: "info" | "warn" | "error" | "hit";
  message: string;
}

export interface DiscoveredEndpoint {
  id: string;
  url: string;
  path: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  statusCode: number;
  contentType: string;
  source: "spider" | "ajax-spider" | "nuclei";
  parentId: string | null;
  edgeKind: "root" | "link" | "xhr" | "form" | "redirect";
  authRequired: boolean;
  alertsCount: number;
}

export interface ScanPreset {
  id: string;
  name: string;
  summary: string;
  engines: string;
  jobs: Omit<
    ScanJob,
    | "id"
    | "status"
    | "progress"
    | "requestsSent"
    | "findingsCount"
    | "retries"
    | "elapsedSec"
  >[];
}

export interface ScanWorkspaceProps {
  workspaceId: string;
  targetUrl?: string;
  environment?: "staging" | "production" | "dev";
  verified?: boolean;
  concurrencyCap?: number;
}
