import type { JobStatus } from "../types";

const STYLES: Record<JobStatus, { dot: string; label: string }> = {
  queued: { dot: "bg-muted-foreground", label: "Queued" },
  running: { dot: "bg-[var(--teal)] animate-pulse", label: "Running" },
  paused: { dot: "bg-[var(--gold)]", label: "Paused" },
  completed: { dot: "bg-[var(--teal)]", label: "Done" },
  failed: { dot: "bg-destructive", label: "Failed" },
  cancelled: { dot: "bg-muted-foreground", label: "Cancelled" },
};

export function StatusPill({ status }: { status: JobStatus }) {
  const s = STYLES[status];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
