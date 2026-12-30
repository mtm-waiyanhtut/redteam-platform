import {
  FileDown,
  FolderKanban,
  Radar,
  SearchCheck,
  Settings,
  SlidersHorizontal,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { href: "/workspaces", label: "Workspaces", icon: FolderKanban, exact: true },
  { href: "/settings", label: "Settings", icon: Settings },
];

export interface WorkspaceStageConfig {
  key: "config" | "scan" | "findings" | "ai" | "report";
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const WORKSPACE_STAGES: readonly WorkspaceStageConfig[] = [
  {
    key: "config",
    label: "Configure Target",
    title: "Configure Target",
    description:
      "Locked target verification, environment scope, and workspace credentials.",
    icon: SlidersHorizontal,
  },
  {
    key: "scan",
    label: "Run Scans",
    title: "Run Scans",
    description:
      "Launch and monitor OWASP ZAP and Nuclei jobs against the verified target.",
    icon: Radar,
  },
  {
    key: "findings",
    label: "View Findings",
    title: "View Findings",
    description:
      "Filter vulnerabilities by severity, inspect evidence, and track remediation.",
    icon: SearchCheck,
  },
  {
    key: "ai",
    label: "AI Triage",
    title: "AI Triage",
    description:
      "Run LLM triage across OpenAI, Anthropic, or OpenAI-compatible providers.",
    icon: Sparkles,
  },
  {
    key: "report",
    label: "Export Report",
    title: "Export Report",
    description:
      "Generate executive briefs and technical exports for stakeholders.",
    icon: FileDown,
  },
];

export type WorkspaceStageKey = WorkspaceStageConfig["key"];

export function isWorkspaceStageKey(
  value: string | null | undefined,
): value is WorkspaceStageKey {
  return (
    value === "config" ||
    value === "scan" ||
    value === "findings" ||
    value === "ai" ||
    value === "report"
  );
}

export function getWorkspaceStageMeta(
  key: WorkspaceStageKey,
): WorkspaceStageConfig {
  return (
    WORKSPACE_STAGES.find((stage) => stage.key === key) ?? WORKSPACE_STAGES[0]
  );
}
