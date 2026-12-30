import type { FindingSeverity } from "../types";

const STYLES: Record<FindingSeverity, string> = {
  critical: "border-destructive/50 bg-destructive/15 text-destructive",
  high: "border-primary/45 bg-primary/12 text-primary",
  medium: "border-[var(--gold)]/60 bg-[var(--gold)]/15 text-foreground",
  low: "border-[var(--teal)]/50 bg-[var(--teal)]/12 text-[var(--teal)]",
  info: "border-border bg-muted/60 text-muted-foreground",
};

export function SeverityBadge({ severity }: { severity: FindingSeverity }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${STYLES[severity]}`}
    >
      {severity}
    </span>
  );
}
