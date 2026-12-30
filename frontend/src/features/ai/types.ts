export type AiProviderKey = "openai" | "anthropic" | "openai_compatible";
export type TriageVerdict =
  | "true_positive"
  | "likely_fp"
  | "needs_review"
  | "duplicate";

export interface AiTriageItem {
  id: string;
  findingId: string;
  title: string;
  endpointPath: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  provider: AiProviderKey;
  model: string;
  verdict: TriageVerdict;
  fpProbability: number; // 0-100
  exploitabilityScore: number; // 0-10
  clusterKey: string;
  summary: string;
  attackChain: string;
  patchSnippet: string;
  approvedForReport: boolean;
}

export interface AiWorkspaceProps {
  workspaceId: string;
  targetUrl?: string;
}
