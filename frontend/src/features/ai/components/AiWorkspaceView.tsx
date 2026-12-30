"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Copy,
  Layers,
  Play,
  Sparkles,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { createSeedTriageItems, PROVIDER_MODELS } from "../constants";
import type {
  AiProviderKey,
  AiTriageItem,
  AiWorkspaceProps,
  TriageVerdict,
} from "../types";
import { VerdictBadge } from "./VerdictBadge";

export function AiWorkspaceView({
  workspaceId,
  targetUrl = "https://staging.example.com",
}: AiWorkspaceProps) {
  const [items, setItems] = useState<AiTriageItem[]>(() =>
    createSeedTriageItems(targetUrl),
  );
  const [provider, setProvider] = useState<AiProviderKey>("anthropic");
  const [model, setModel] = useState<string>(
    PROVIDER_MODELS.anthropic.defaultModel,
  );
  const [selectedId, setSelectedId] = useState<string>("t-1");
  const [verdictFilter, setVerdictFilter] = useState<"ALL" | TriageVerdict>(
    "ALL",
  );
  const [runningBatch, setRunningBatch] = useState(false);
  const [copiedPatch, setCopiedPatch] = useState(false);

  const selected = useMemo(
    () => items.find((i) => i.id === selectedId) ?? items[0] ?? null,
    [items, selectedId],
  );

  const visibleItems = useMemo(() => {
    if (verdictFilter === "ALL") return items;
    return items.filter((i) => i.verdict === verdictFilter);
  }, [items, verdictFilter]);

  const stats = useMemo(() => {
    const approved = items.filter((i) => i.approvedForReport).length;
    const truePos = items.filter((i) => i.verdict === "true_positive").length;
    const clusters = new Set(items.map((i) => i.clusterKey)).size;
    const avgFp =
      items.length === 0
        ? 0
        : Math.round(
            items.reduce((sum, i) => sum + i.fpProbability, 0) / items.length,
          );
    return { approved, truePos, clusters, avgFp };
  }, [items]);

  function handleProviderChange(next: AiProviderKey) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next].defaultModel);
  }

  function runBatchTriage() {
    setRunningBatch(true);
    setTimeout(() => {
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          provider,
          model,
          fpProbability:
            item.verdict === "likely_fp"
              ? Math.min(96, item.fpProbability + 2)
              : Math.max(3, item.fpProbability - 1),
        })),
      );
      setRunningBatch(false);
    }, 350);
  }

  function toggleReportApproval(id: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, approvedForReport: !item.approvedForReport }
          : item,
      ),
    );
  }

  function setVerdict(id: string, verdict: TriageVerdict) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, verdict } : item)),
    );
  }

  async function copyPatch(snippet: string) {
    await navigator.clipboard?.writeText(snippet);
    setCopiedPatch(true);
    setTimeout(() => setCopiedPatch(false), 1200);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      {/* Provider & Handoff Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-[var(--gold)]" />
          <select
            value={provider}
            onChange={(e) =>
              handleProviderChange(e.target.value as AiProviderKey)
            }
            aria-label="LLM provider"
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium"
          >
            {(Object.keys(PROVIDER_MODELS) as AiProviderKey[]).map((key) => (
              <option key={key} value={key}>
                {PROVIDER_MODELS[key].label}
              </option>
            ))}
          </select>
          <Input
            value={model}
            onChange={(e) => setModel(e.target.value)}
            aria-label="Model identifier"
            className="h-9 w-48 rounded-xl font-mono text-xs"
          />
          <Button
            type="button"
            size="sm"
            onClick={runBatchTriage}
            disabled={runningBatch}
            className="rounded-xl"
          >
            <Play className="mr-1.5 h-3.5 w-3.5" />
            {runningBatch ? "Triaging..." : "Re-triage queue"}
          </Button>
        </div>

        <Link
          href={`/workspaces/${workspaceId}/report`}
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "rounded-xl",
          )}
        >
          Continue to report ({stats.approved})
          <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Confirmed TP" value={String(stats.truePos)} />
        <StatTile label="Clusters" value={String(stats.clusters)} />
        <StatTile label="Avg FP Risk" value={`${stats.avgFp}%`} />
        <StatTile
          label="Report Ready"
          value={`${stats.approved}/${items.length}`}
        />
      </div>

      {/* Split View: Triage Queue + Reasoning Workbench */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <section className="min-w-0 flex-1 space-y-3 rounded-2xl border border-border/80 bg-card/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-base font-medium text-foreground">
              Triage Queue
            </h2>
            <select
              value={verdictFilter}
              onChange={(e) =>
                setVerdictFilter(e.target.value as "ALL" | TriageVerdict)
              }
              aria-label="Filter by verdict"
              className="h-8 rounded-xl border border-input bg-background px-2.5 text-xs"
            >
              <option value="ALL">All verdicts</option>
              <option value="true_positive">True Positive</option>
              <option value="needs_review">Needs Review</option>
              <option value="likely_fp">Likely FP</option>
              <option value="duplicate">Duplicate</option>
            </select>
          </div>

          <div className="divide-y divide-border/60 rounded-xl border border-border/70 bg-background/50">
            {visibleItems.map((item) => {
              const active = item.id === selected?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                    active ? "bg-primary/8" : "hover:bg-muted/35"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <VerdictBadge verdict={item.verdict} />
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                        <Layers className="h-3 w-3" />
                        {item.clusterKey}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      {item.endpointPath} · FP {item.fpProbability}% · Exploit{" "}
                      {item.exploitabilityScore}/10
                    </p>
                  </div>
                  {item.approvedForReport && (
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--teal)]" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {selected && (
          <aside className="flex w-full flex-col space-y-4 rounded-2xl border border-border/80 bg-card/90 p-5 xl:sticky xl:top-4 xl:w-[440px] xl:shrink-0">
            <div className="flex items-start justify-between gap-3 border-b border-border/70 pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-[var(--teal)]" />
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {selected.provider} · {selected.model}
                  </span>
                </div>
                <h2 className="mt-1.5 font-editorial text-base font-medium text-foreground">
                  {selected.title}
                </h2>
              </div>
              <VerdictBadge verdict={selected.verdict} />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  "true_positive",
                  "needs_review",
                  "likely_fp",
                  "duplicate",
                ] as TriageVerdict[]
              ).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVerdict(selected.id, v)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    selected.verdict === v
                      ? "border-primary bg-primary/12 text-foreground"
                      : "border-border/70 bg-background/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {v.replace("_", " ")}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-mono text-[10px] uppercase text-muted-foreground">
                Analyst Summary
              </p>
              <p className="rounded-xl border border-border/70 bg-background/60 p-3 leading-relaxed text-foreground">
                {selected.summary}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-mono text-[10px] uppercase text-muted-foreground">
                Attack Path Hypothesis
              </p>
              <pre className="overflow-x-auto rounded-xl border border-border/70 bg-background/80 p-3 font-mono text-[11px] whitespace-pre-wrap text-foreground">
                {selected.attackChain}
              </pre>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase text-[var(--teal)]">
                  Suggested Patch
                </p>
                <button
                  type="button"
                  onClick={() => copyPatch(selected.patchSnippet)}
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                >
                  <Copy className="h-3 w-3" />
                  {copiedPatch ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl border border-border/70 bg-background/80 p-3 font-mono text-[11px] whitespace-pre-wrap text-foreground">
                {selected.patchSnippet}
              </pre>
            </div>

            <Button
              type="button"
              variant={selected.approvedForReport ? "secondary" : "default"}
              onClick={() => toggleReportApproval(selected.id)}
              className="w-full rounded-xl"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {selected.approvedForReport
                ? "Included in Report Draft"
                : "Include in Report Draft"}
            </Button>
          </aside>
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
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
