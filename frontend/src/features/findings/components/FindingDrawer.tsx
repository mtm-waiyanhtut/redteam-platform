"use client";

import { Copy, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { FindingItem, FindingStatus } from "../types";
import { STATUS_LABELS } from "../constants";
import { SeverityBadge } from "./SeverityBadge";

interface Props {
  finding: FindingItem | null;
  onClose: () => void;
  onStatusChange: (id: string, status: FindingStatus) => void;
}

export function FindingDrawer({ finding, onClose, onStatusChange }: Props) {
  const [copied, setCopied] = useState(false);

  if (!finding) return null;

  async function copyCurl() {
    const cmd = `curl -i -X ${finding!.method} "${finding!.url}"`;
    await navigator.clipboard?.writeText(cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <aside className="flex w-full flex-col rounded-2xl border border-border/80 bg-card/90 backdrop-blur-md xl:sticky xl:top-4 xl:w-[410px] xl:shrink-0">
      <div className="flex items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge severity={finding.severity} />
            <span className="font-mono text-[11px] uppercase text-muted-foreground">
              {finding.engine} · {finding.templateOrRuleId}
            </span>
          </div>
          <h2 className="mt-2 font-editorial text-base font-medium text-foreground">
            {finding.title}
          </h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close finding inspector"
          className="h-8 w-8 shrink-0 rounded-lg"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-4 p-5 text-xs">
        <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-border/70 bg-background/60 p-3 font-mono">
          <div>
            <p className="text-[10px] uppercase text-muted-foreground">
              Endpoint
            </p>
            <p className="mt-0.5 truncate text-foreground">
              {finding.method} {finding.endpointPath}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-muted-foreground">
              Confidence
            </p>
            <p className="mt-0.5 uppercase text-foreground">
              {finding.confidence}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-muted-foreground">CWE</p>
            <p className="mt-0.5 text-foreground">{finding.cwe ?? "—"}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-muted-foreground">CVSS</p>
            <p className="mt-0.5 text-foreground">{finding.cvss ?? "—"}</p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[10px] uppercase text-muted-foreground">
            Triage Status
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(STATUS_LABELS) as FindingStatus[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(finding.id, status)}
                className={`rounded-xl border px-3 py-2 text-left font-medium transition-colors ${
                  finding.status === status
                    ? "border-primary bg-primary/12 text-foreground"
                    : "border-border/70 bg-background/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                {STATUS_LABELS[status]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-1.5 font-mono text-[10px] uppercase text-muted-foreground">
            Evidence & Request Trace
          </h3>
          <pre className="overflow-x-auto rounded-xl border border-border/70 bg-background/80 p-3 font-mono text-[11px] whitespace-pre-wrap text-foreground">
            {finding.evidence}
          </pre>
        </div>

        <div>
          <h3 className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--teal)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Remediation Guidance
          </h3>
          <p className="rounded-xl border border-border/70 bg-background/60 p-3 leading-relaxed text-foreground">
            {finding.remediation}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-border/60 pt-3">
          <span className="font-mono text-[10px] text-muted-foreground">
            {finding.discoveredAt}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={copyCurl}
            className="rounded-xl"
          >
            <Copy className="mr-1.5 h-3.5 w-3.5" />
            {copied ? "Copied curl" : "Copy curl"}
          </Button>
        </div>
      </div>
    </aside>
  );
}
