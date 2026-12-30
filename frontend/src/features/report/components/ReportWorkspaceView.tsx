"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Download, FileText, Printer } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  buildMarkdownReport,
  createInitialReportConfig,
  createSeedReportFindings,
} from "../constants";
import type {
  ReportConfig,
  ReportFindingRow,
  ReportWorkspaceProps,
} from "../types";

export function ReportWorkspaceView({
  workspaceId,
  workspaceName,
  targetUrl = "https://staging.example.com",
}: ReportWorkspaceProps) {
  const [config, setConfig] = useState<ReportConfig>(() =>
    createInitialReportConfig(workspaceName, targetUrl),
  );
  const [findings, setFindings] = useState<ReportFindingRow[]>(() =>
    createSeedReportFindings(),
  );
  const [copied, setCopied] = useState(false);

  const includedFindings = useMemo(
    () => findings.filter((f) => f.included),
    [findings],
  );

  const markdown = useMemo(
    () => buildMarkdownReport(config, targetUrl, findings),
    [config, targetUrl, findings],
  );

  const severityCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    for (const f of includedFindings) counts[f.severity] += 1;
    return counts;
  }, [includedFindings]);

  function toggleFinding(id: string) {
    setFindings((prev) =>
      prev.map((f) => (f.id === id ? { ...f, included: !f.included } : f)),
    );
  }

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyMarkdown() {
    await navigator.clipboard?.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/70 px-4 py-3">
        <div className="flex items-center gap-3 text-xs">
          <Link
            href={`/workspaces/${workspaceId}/ai`}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "rounded-xl",
            )}
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            AI Triage
          </Link>
          <span className="font-mono text-muted-foreground">
            {includedFindings.length} of {findings.length} findings included
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyMarkdown}
            className="rounded-xl"
          >
            <Copy className="mr-1.5 h-3.5 w-3.5" />
            {copied ? "Copied MD" : "Copy Markdown"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              downloadFile(
                `report-${workspaceId}.md`,
                markdown,
                "text/markdown;charset=utf-8",
              )
            }
            className="rounded-xl"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Export .md
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              downloadFile(
                `report-${workspaceId}.json`,
                JSON.stringify(
                  { config, targetUrl, findings: includedFindings },
                  null,
                  2,
                ),
                "application/json",
              )
            }
            className="rounded-xl"
          >
            <FileText className="mr-1.5 h-3.5 w-3.5" />
            Export .json
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => window.print()}
            className="rounded-xl"
          >
            <Printer className="mr-1.5 h-3.5 w-3.5" />
            Print / PDF
          </Button>
        </div>
      </div>

      {/* Split Layout: Builder Controls + Live Editorial Preview */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        {/* Left: Metadata & Section Toggles */}
        <section className="w-full space-y-5 rounded-2xl border border-border/80 bg-card/70 p-5 xl:w-[390px] xl:shrink-0">
          <h2 className="font-editorial text-base font-medium text-foreground">
            Report Builder
          </h2>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Title
              </span>
              <Input
                value={config.title}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, title: e.target.value }))
                }
                className="h-9 rounded-xl text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Client
              </span>
              <Input
                value={config.clientName}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, clientName: e.target.value }))
                }
                className="h-9 rounded-xl text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Executive Summary
              </span>
              <textarea
                rows={4}
                value={config.executiveSummary}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, executiveSummary: e.target.value }))
                }
                className="w-full rounded-xl border border-input bg-background p-3 text-xs leading-relaxed outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          </div>

          <div className="space-y-2 border-t border-border/60 pt-4 text-xs">
            <p className="font-mono text-[10px] uppercase text-muted-foreground">
              Sections
            </p>
            {(
              [
                ["includeMethodology", "Include Methodology"],
                ["includeEvidence", "Include Evidence Traces"],
                ["includeRemediation", "Include Remediation Matrix"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5"
              >
                <input
                  type="checkbox"
                  checked={config[key]}
                  onChange={() => setConfig((c) => ({ ...c, [key]: !c[key] }))}
                  className="h-4 w-4 rounded border-input accent-[var(--primary)]"
                />
                <span className="text-foreground">{label}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2 border-t border-border/60 pt-4 text-xs">
            <p className="font-mono text-[10px] uppercase text-muted-foreground">
              Findings Selection
            </p>
            <div className="space-y-1.5">
              {findings.map((f) => (
                <label
                  key={f.id}
                  className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border/70 bg-background/50 p-2.5"
                >
                  <input
                    type="checkbox"
                    checked={f.included}
                    onChange={() => toggleFinding(f.id)}
                    className="mt-0.5 h-4 w-4 rounded border-input accent-[var(--primary)]"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {f.title}
                    </p>
                    <p className="font-mono text-[10px] uppercase text-muted-foreground">
                      {f.severity} · {f.endpointPath}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Live Printable Preview */}
        <article className="min-w-0 flex-1 space-y-6 rounded-2xl border border-border/80 bg-card/95 p-6 shadow-xs lg:p-8">
          <header className="border-b border-border/70 pb-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--teal)]">
              Security Assessment Deliverable
            </p>
            <h1 className="mt-1.5 font-editorial text-2xl font-medium text-foreground">
              {config.title}
            </h1>
            <div className="mt-3 flex flex-wrap gap-4 font-mono text-xs text-muted-foreground">
              <span>Target: {targetUrl}</span>
              <span>Client: {config.clientName}</span>
              <span>Assessor: {config.assessorName}</span>
            </div>
          </header>

          {/* Severity Rollup */}
          <div className="grid grid-cols-5 gap-2.5">
            {(["critical", "high", "medium", "low", "info"] as const).map(
              (sev) => (
                <div
                  key={sev}
                  className="rounded-xl border border-border/70 bg-background/60 px-3 py-2 text-center"
                >
                  <p className="font-mono text-[10px] uppercase text-muted-foreground">
                    {sev}
                  </p>
                  <p className="font-mono text-lg font-semibold text-foreground">
                    {severityCounts[sev]}
                  </p>
                </div>
              ),
            )}
          </div>

          <section className="space-y-2">
            <h2 className="font-editorial text-lg text-foreground">
              Executive Summary
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {config.executiveSummary}
            </p>
          </section>

          {config.includeMethodology && (
            <section className="space-y-2">
              <h2 className="font-editorial text-lg text-foreground">
                Methodology
              </h2>
              <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                <li>
                  Target verification, scope lock, and auth/context
                  configuration.
                </li>
                <li>Discovery crawl using OWASP ZAP Spider & AJAX Spider.</li>
                <li>
                  Active/passive analysis via OWASP ZAP and Nuclei template
                  sweeps.
                </li>
                <li>
                  AI-assisted and analyst triage prior to report generation.
                </li>
              </ol>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="font-editorial text-lg text-foreground">
              Included Findings ({includedFindings.length})
            </h2>
            {includedFindings.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
                Select at least one finding in the builder to populate this
                report.
              </p>
            ) : (
              includedFindings.map((f, idx) => (
                <div
                  key={f.id}
                  className="space-y-2.5 rounded-xl border border-border/70 bg-background/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-base text-foreground">
                      {idx + 1}. {f.title}
                    </h3>
                    <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                      {f.severity}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">
                    {f.endpointPath}
                    {f.cwe ? ` · ${f.cwe}` : ""}
                    {f.cvss !== undefined ? ` · CVSS ${f.cvss}` : ""}
                  </p>
                  <p className="text-sm text-foreground">{f.summary}</p>
                  {config.includeEvidence && (
                    <pre className="overflow-x-auto rounded-lg border border-border/70 bg-card p-3 font-mono text-[11px] whitespace-pre-wrap text-foreground">
                      {f.evidence}
                    </pre>
                  )}
                  {config.includeRemediation && (
                    <p className="text-xs text-[var(--teal)]">
                      <span className="font-semibold">Remediation:</span>{" "}
                      {f.remediation}
                    </p>
                  )}
                </div>
              ))
            )}
          </section>
        </article>
      </div>
    </div>
  );
}
