"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  GitBranch,
  Pause,
  Play,
  Radar,
  RotateCcw,
  ShieldAlert,
  Square,
  Terminal,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  createSeedEndpoints,
  INITIAL_JOBS,
  INITIAL_LOGS,
  SCAN_PRESETS,
} from "../constants";
import type {
  DiscoveredEndpoint,
  JobStatus,
  ScanJob,
  ScanLogEntry,
  ScanWorkspaceProps,
  ZapPhaseKey,
} from "../types";
import { SitemapPanel } from "./SitemapPanel";
import { StatusPill } from "./StatusPill";

const ZAP_PHASES: { key: ZapPhaseKey; label: string; gated?: boolean }[] = [
  { key: "spider", label: "Spider" },
  { key: "ajax-spider", label: "AJAX Spider" },
  { key: "passive", label: "Passive Scan" },
  { key: "active", label: "Active Scan", gated: true },
];

export function ScanWorkspaceView({
  workspaceId,
  targetUrl = "https://staging.example.com",
  environment = "staging",
  verified = false,
  concurrencyCap = 3,
}: ScanWorkspaceProps) {
  const [jobs, setJobs] = useState<ScanJob[]>(INITIAL_JOBS);
  const [logs, setLogs] = useState<ScanLogEntry[]>(INITIAL_LOGS);
  const [endpoints, setEndpoints] = useState<DiscoveredEndpoint[]>(() =>
    createSeedEndpoints(targetUrl),
  );
  const [activeTab, setActiveTab] = useState<"logs" | "endpoints">("logs");
  const [scheduleMode, setScheduleMode] = useState<"now" | "scheduled">("now");
  const [scheduleTime, setScheduleTime] = useState("22:00");
  const [sitemapOpen, setSitemapOpen] = useState(true);
  const [sitemapExpanded, setSitemapExpanded] = useState(false);
  const [pendingActiveScan, setPendingActiveScan] = useState(false);

  const metrics = useMemo(() => {
    const running = jobs.filter((j) => j.status === "running").length;
    const queued = jobs.filter((j) => j.status === "queued").length;
    const completed = jobs.filter((j) => j.status === "completed").length;
    const retries = jobs.reduce((sum, j) => sum + j.retries, 0);
    const elapsed = jobs.reduce((max, j) => Math.max(max, j.elapsedSec), 0);
    return { running, queued, completed, retries, elapsed };
  }, [jobs]);

  function appendLog(
    engine: "zap" | "nuclei",
    level: ScanLogEntry["level"],
    message: string,
  ) {
    const now = new Date().toTimeString().slice(0, 8);
    setLogs((prev) => [
      { id: crypto.randomUUID(), timestamp: now, engine, level, message },
      ...prev,
    ]);
  }

  function enqueueJob(
    label: string,
    engine: "zap" | "nuclei",
    phase?: ZapPhaseKey,
  ) {
    const id = crypto.randomUUID();
    const status: JobStatus =
      metrics.running < concurrencyCap && scheduleMode === "now"
        ? "running"
        : "queued";
    setJobs((prev) => [
      {
        id,
        label,
        engine,
        phase,
        status,
        progress: status === "running" ? 12 : 0,
        requestsSent: 0,
        findingsCount: 0,
        retries: 0,
        elapsedSec: 0,
        scheduledFor: scheduleMode === "scheduled" ? scheduleTime : undefined,
      },
      ...prev,
    ]);
    appendLog(
      engine,
      "info",
      `${label} ${status === "running" ? "started" : `queued (${scheduleMode === "scheduled" ? scheduleTime : "cap reached"})`}.`,
    );
  }

  function triggerZapPhase(phase: ZapPhaseKey, label: string, gated?: boolean) {
    if (gated && (!verified || environment === "production")) {
      setPendingActiveScan(true);
      return;
    }
    enqueueJob(`ZAP ${label}`, "zap", phase);
  }

  function applyPreset(presetId: string) {
    const preset = SCAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    preset.jobs.forEach((j) => enqueueJob(j.label, j.engine, j.phase));
  }

  function updateJobStatus(id: string, status: JobStatus) {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== id) return j;
        return {
          ...j,
          status,
          retries:
            status === "queued" && j.status === "failed"
              ? j.retries + 1
              : j.retries,
        };
      }),
    );
  }

  function handleExcludePath(path: string) {
    setEndpoints((prev) => prev.filter((ep) => ep.path !== path));
    appendLog("zap", "warn", `Excluded ${path} from active sitemap view.`);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      {/* Gatekeeper & Sitemap Toggle Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono text-muted-foreground">{targetUrl}</span>
          <span className="rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 font-mono uppercase">
            {environment}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              verified ? "text-[var(--teal)]" : "text-[var(--gold)]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                verified ? "bg-[var(--teal)]" : "bg-[var(--gold)]"
              }`}
            />
            {verified ? "Verified" : "Unverified target"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={sitemapOpen ? "secondary" : "outline"}
            size="sm"
            onClick={() => setSitemapOpen((v) => !v)}
            className="rounded-xl"
          >
            <GitBranch className="mr-1.5 h-3.5 w-3.5" />
            {sitemapOpen ? "Hide Sitemap" : "Open Sitemap"}
          </Button>
          <Link
            href={`/workspaces/${workspaceId}/findings`}
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "rounded-xl",
            )}
          >
            View findings
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <MetricTile label="Running" value={String(metrics.running)} />
        <MetricTile label="Queued" value={String(metrics.queued)} />
        <MetricTile label="Completed" value={String(metrics.completed)} />
        <MetricTile label="Retries" value={String(metrics.retries)} />
        <MetricTile label="Elapsed" value={`${metrics.elapsed}s`} />
      </div>

      {/* Workspace Split: Main Scan Controls + Docked/Expanded Sitemap */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        {!sitemapExpanded && (
          <div className="min-w-0 flex-1 space-y-5">
            {/* Presets & Run Mode */}
            <section className="rounded-2xl border border-border/80 bg-card/70 p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-base font-medium text-foreground">
                    Scan Presets & Execution
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Concurrency cap: {concurrencyCap} workers
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <select
                    value={scheduleMode}
                    onChange={(e) =>
                      setScheduleMode(e.target.value as "now" | "scheduled")
                    }
                    className="h-9 rounded-xl border border-input bg-background px-3"
                  >
                    <option value="now">One-off run</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                  {scheduleMode === "scheduled" && (
                    <input
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="h-9 rounded-xl border border-input bg-background px-2.5 font-mono text-xs"
                    />
                  )}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {SCAN_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className="group rounded-xl border border-border/80 bg-background/60 p-3.5 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"
                  >
                    <p className="text-sm font-medium text-foreground">
                      {preset.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {preset.summary}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-[var(--teal)]">
                      {preset.engines}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* Engine Triggers: ZAP & Nuclei */}
            <div className="grid gap-5 md:grid-cols-2">
              <section className="rounded-2xl border border-border/80 bg-card/70 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-editorial text-base font-medium text-foreground">
                    OWASP ZAP Phases
                  </h2>
                  <Radar className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {ZAP_PHASES.map((phase) => (
                    <Button
                      key={phase.key}
                      type="button"
                      variant={phase.gated ? "default" : "outline"}
                      onClick={() =>
                        triggerZapPhase(phase.key, phase.label, phase.gated)
                      }
                      className="justify-start rounded-xl"
                    >
                      <Play className="mr-2 h-3.5 w-3.5" />
                      {phase.label}
                    </Button>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-border/80 bg-card/70 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-editorial text-base font-medium text-foreground">
                    Nuclei Runner
                  </h2>
                  <Terminal className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => enqueueJob("Nuclei CVE Sweep", "nuclei")}
                    className="justify-start rounded-xl"
                  >
                    <Play className="mr-2 h-3.5 w-3.5" />
                    CVE Sweep
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => enqueueJob("Nuclei Exposures", "nuclei")}
                    className="justify-start rounded-xl"
                  >
                    <Play className="mr-2 h-3.5 w-3.5" />
                    Exposures
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => enqueueJob("Nuclei Misconfig", "nuclei")}
                    className="justify-start rounded-xl"
                  >
                    <Play className="mr-2 h-3.5 w-3.5" />
                    Misconfig
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      enqueueJob("Nuclei Full Templates", "nuclei")
                    }
                    className="justify-start rounded-xl"
                  >
                    <Play className="mr-2 h-3.5 w-3.5" />
                    Full Run
                  </Button>
                </div>
              </section>
            </div>

            {/* Job Queue */}
            <section className="rounded-2xl border border-border/80 bg-card/70 p-5">
              <h2 className="mb-3 font-editorial text-base font-medium text-foreground">
                Job Queue
              </h2>
              <div className="space-y-2.5">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/50 px-4 py-3"
                  >
                    <div className="min-w-[180px] flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {job.label}
                        </span>
                        <StatusPill status={job.status} />
                      </div>
                      <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground font-mono">
                        <span>{job.progress}%</span>
                        <span>{job.requestsSent} reqs</span>
                        <span>{job.findingsCount} hits</span>
                        {job.scheduledFor && <span>@{job.scheduledFor}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {job.status === "running" && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => updateJobStatus(job.id, "paused")}
                          aria-label="Pause job"
                          className="h-8 w-8 rounded-lg"
                        >
                          <Pause className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {(job.status === "paused" || job.status === "queued") && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => updateJobStatus(job.id, "running")}
                          aria-label="Resume job"
                          className="h-8 w-8 rounded-lg"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {(job.status === "failed" ||
                        job.status === "cancelled") && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => updateJobStatus(job.id, "queued")}
                          aria-label="Retry job"
                          className="h-8 w-8 rounded-lg"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {(job.status === "running" ||
                        job.status === "queued" ||
                        job.status === "paused") && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => updateJobStatus(job.id, "cancelled")}
                          aria-label="Cancel job"
                          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive"
                        >
                          <Square className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Live Logs & Spider Results */}
            <section className="rounded-2xl border border-border/80 bg-card/70 p-5">
              <div className="mb-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("logs")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    activeTab === "logs"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Streaming Logs ({logs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("endpoints")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    activeTab === "endpoints"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Spider & Discovered URLs ({endpoints.length})
                </button>
              </div>

              {activeTab === "logs" ? (
                <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border border-border/70 bg-background/70 p-3 font-mono text-xs">
                  {logs.map((entry) => (
                    <div key={entry.id} className="flex items-start gap-2.5">
                      <span className="shrink-0 text-muted-foreground">
                        {entry.timestamp}
                      </span>
                      <span className="shrink-0 uppercase text-[var(--teal)]">
                        {entry.engine}
                      </span>
                      <span
                        className={
                          entry.level === "warn"
                            ? "text-[var(--gold)]"
                            : entry.level === "error"
                              ? "text-destructive"
                              : "text-foreground"
                        }
                      >
                        {entry.message}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/70">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border/70 bg-muted/40 font-mono text-[11px] text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2">Method</th>
                        <th className="px-3 py-2">Endpoint</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Source</th>
                        <th className="px-3 py-2">Alerts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50 font-mono">
                      {endpoints.map((ep) => (
                        <tr key={ep.id} className="hover:bg-muted/30">
                          <td className="px-3 py-2 font-semibold">
                            {ep.method}
                          </td>
                          <td className="max-w-[280px] truncate px-3 py-2">
                            {ep.path}
                          </td>
                          <td className="px-3 py-2">{ep.statusCode}</td>
                          <td className="px-3 py-2 text-muted-foreground">
                            {ep.source}
                          </td>
                          <td className="px-3 py-2">{ep.alertsCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {sitemapOpen && (
          <div
            className={
              sitemapExpanded
                ? "h-[calc(100dvh-13rem)] w-full"
                : "xl:sticky xl:top-4 xl:h-[calc(100dvh-13rem)]"
            }
          >
            <SitemapPanel
              endpoints={endpoints}
              expanded={sitemapExpanded}
              onToggleExpand={() => setSitemapExpanded((v) => !v)}
              onClose={() => {
                setSitemapOpen(false);
                setSitemapExpanded(false);
              }}
              onExcludePath={handleExcludePath}
            />
          </div>
        )}
      </div>

      {/* Confirmation Modal for Active Scan Gate */}
      {pendingActiveScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold)]" />
              <div>
                <h3 className="font-editorial text-lg text-foreground">
                  Confirm ZAP Active Scan
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {!verified
                    ? "Ownership is not verified yet."
                    : "Target is marked as production."}{" "}
                  Active scanning sends intrusive payloads to{" "}
                  <span className="font-mono text-foreground">{targetUrl}</span>
                  .
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPendingActiveScan(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setPendingActiveScan(false);
                  enqueueJob("ZAP Active Scan", "zap", "active");
                }}
                className="rounded-full px-5"
              >
                <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
                Queue anyway
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card/65 px-4 py-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-mono text-lg font-semibold text-foreground">
        {value}
      </p>
    </div>
  );
}
