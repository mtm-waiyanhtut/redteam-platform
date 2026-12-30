"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCheck, Search, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  createSeedFindings,
  SEVERITY_ORDER,
  STATUS_LABELS,
} from "../constants";
import type {
  FindingEngine,
  FindingItem,
  FindingSeverity,
  FindingStatus,
  FindingsWorkspaceProps,
} from "../types";
import { FindingDrawer } from "./FindingDrawer";
import { SeverityBadge } from "./SeverityBadge";

export function FindingsWorkspaceView({
  workspaceId,
  targetUrl = "https://staging.example.com",
}: FindingsWorkspaceProps) {
  const [findings, setFindings] = useState<FindingItem[]>(() =>
    createSeedFindings(targetUrl),
  );
  const [selectedId, setSelectedId] = useState<string | null>("f-101");
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"ALL" | FindingSeverity>(
    "ALL",
  );
  const [statusFilter, setStatusFilter] = useState<"ALL" | FindingStatus>(
    "ALL",
  );
  const [engineFilter, setEngineFilter] = useState<"ALL" | FindingEngine>(
    "ALL",
  );

  const counts = useMemo(() => {
    const bySeverity: Record<FindingSeverity, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      info: 0,
    };
    let open = 0;
    for (const f of findings) {
      bySeverity[f.severity] += 1;
      if (f.status === "open") open += 1;
    }
    return { total: findings.length, open, bySeverity };
  }, [findings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return findings
      .filter((f) => {
        if (severityFilter !== "ALL" && f.severity !== severityFilter)
          return false;
        if (statusFilter !== "ALL" && f.status !== statusFilter) return false;
        if (engineFilter !== "ALL" && f.engine !== engineFilter) return false;
        if (!q) return true;
        return (
          f.title.toLowerCase().includes(q) ||
          f.endpointPath.toLowerCase().includes(q) ||
          f.templateOrRuleId.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  }, [findings, query, severityFilter, statusFilter, engineFilter]);

  const selectedFinding = useMemo(
    () => findings.find((f) => f.id === selectedId) ?? null,
    [findings, selectedId],
  );

  const selectedBatchIds = useMemo(
    () =>
      Object.entries(checkedIds)
        .filter(([, v]) => v)
        .map(([id]) => id),
    [checkedIds],
  );

  function updateStatus(id: string, status: FindingStatus) {
    setFindings((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status } : f)),
    );
  }

  function applyBulkStatus(status: FindingStatus) {
    if (selectedBatchIds.length === 0) return;
    const set = new Set(selectedBatchIds);
    setFindings((prev) =>
      prev.map((f) => (set.has(f.id) ? { ...f, status } : f)),
    );
    setCheckedIds({});
  }

  function toggleChecked(id: string) {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono text-muted-foreground">{targetUrl}</span>
          <span className="rounded-full bg-primary/12 px-2.5 py-0.5 font-mono text-primary">
            {counts.open} open
          </span>
          <span className="font-mono text-muted-foreground">
            {counts.total} total alerts
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/workspaces/${workspaceId}/ai`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-xl",
            )}
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5 text-[var(--gold)]" />
            AI Triage
          </Link>
          <Link
            href={`/workspaces/${workspaceId}/report`}
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "rounded-xl",
            )}
          >
            Build report
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Severity Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(
          ["critical", "high", "medium", "low", "info"] as FindingSeverity[]
        ).map((sev) => (
          <button
            key={sev}
            type="button"
            onClick={() =>
              setSeverityFilter((prev) => (prev === sev ? "ALL" : sev))
            }
            className={`rounded-2xl border px-4 py-3 text-left transition-colors ${
              severityFilter === sev
                ? "border-primary bg-primary/10"
                : "border-border/80 bg-card/65 hover:bg-muted/40"
            }`}
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {sev}
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-foreground">
              {counts.bySeverity[sev]}
            </p>
          </button>
        ))}
      </div>

      {/* Main Queue + Inspector Split */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <section className="min-w-0 flex-1 space-y-3 rounded-2xl border border-border/80 bg-card/70 p-4">
          {/* Filter & Bulk Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, path, rule ID..."
                className="h-9 rounded-xl pl-9 text-xs"
              />
            </div>

            <select
              value={engineFilter}
              onChange={(e) =>
                setEngineFilter(e.target.value as "ALL" | FindingEngine)
              }
              aria-label="Filter by scanner engine"
              className="h-9 rounded-xl border border-input bg-background px-3 font-mono text-xs"
            >
              <option value="ALL">All engines</option>
              <option value="zap">ZAP</option>
              <option value="nuclei">Nuclei</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "ALL" | FindingStatus)
              }
              aria-label="Filter by status"
              className="h-9 rounded-xl border border-input bg-background px-3 text-xs"
            >
              <option value="ALL">All statuses</option>
              <option value="open">Open</option>
              <option value="triaged">Triaged</option>
              <option value="false_positive">False Positive</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {selectedBatchIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--gold)]/50 bg-[var(--gold)]/10 px-3.5 py-2 text-xs">
              <span className="font-mono font-medium">
                {selectedBatchIds.length} selected
              </span>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => applyBulkStatus("triaged")}
                  className="h-7 rounded-lg text-[11px]"
                >
                  <CheckCheck className="mr-1 h-3 w-3" />
                  Mark Triaged
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => applyBulkStatus("false_positive")}
                  className="h-7 rounded-lg text-[11px]"
                >
                  False Positive
                </Button>
              </div>
            </div>
          )}

          {/* Findings List */}
          <div className="divide-y divide-border/60 rounded-xl border border-border/70 bg-background/50">
            {filtered.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                No findings match the current filters.
              </p>
            ) : (
              filtered.map((item) => {
                const active = item.id === selectedId;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`flex cursor-pointer items-start gap-3 px-4 py-3.5 transition-colors ${
                      active ? "bg-primary/8" : "hover:bg-muted/35"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedIds[item.id])}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleChecked(item.id)}
                      aria-label={`Select ${item.title}`}
                      className="mt-1 h-4 w-4 rounded border-input accent-[var(--primary)]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={item.severity} />
                        <span className="font-mono text-[10px] uppercase text-muted-foreground">
                          {item.engine}
                        </span>
                        <span className="rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 text-[10px] text-muted-foreground">
                          {STATUS_LABELS[item.status]}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {item.method} {item.endpointPath} ·{" "}
                        {item.templateOrRuleId}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <FindingDrawer
          finding={selectedFinding}
          onClose={() => setSelectedId(null)}
          onStatusChange={updateStatus}
        />
      </div>
    </div>
  );
}
