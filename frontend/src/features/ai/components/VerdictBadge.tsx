import type { TriageVerdict } from "../types";
import { VERDICT_LABELS } from "../constants";

const STYLES: Record<TriageVerdict, string> = {
  true_positive: "border-destructive/50 bg-destructive/15 text-destructive",
  needs_review: "border-[var(--gold)]/60 bg-[var(--gold)]/15 text-foreground",
  likely_fp: "border-[var(--teal)]/50 bg-[var(--teal)]/12 text-[var(--teal)]",
  duplicate: "border-border bg-muted/70 text-muted-foreground",
};

export function VerdictBadge({ verdict }: { verdict: TriageVerdict }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${STYLES[verdict]}`}
    >
      {VERDICT_LABELS[verdict]}
    </span>
  );
}
