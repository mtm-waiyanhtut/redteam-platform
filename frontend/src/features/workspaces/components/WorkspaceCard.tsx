"use client";

import { useState, type MouseEvent } from "react";
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  ChevronRight,
  Lock,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  EnvironmentType,
  WorkspaceResponse,
} from "@/features/workspaces/types";
import { SiteFavicon } from "./SiteFavicon";

interface WorkspaceCardProps {
  workspace: WorkspaceResponse;
  isBusy: boolean;
  onAttachTarget: (
    workspaceId: string,
    payload: { name: string; base_url: string; environment: EnvironmentType },
  ) => Promise<void>;
  onVerify: (workspaceId: string) => void;
  onToggleArchive: (ws: WorkspaceResponse) => void;
  onDelete: (ws: WorkspaceResponse) => void;
  onOpen: (workspaceId: string, event: MouseEvent<HTMLElement>) => void;
}

function parseTargetMeta(rawUrl: string) {
  try {
    const parsed = new URL(rawUrl);
    return {
      originLabel: `${parsed.protocol}//${parsed.host}`,
      protocol: parsed.protocol.replace(":", "").toUpperCase(),
    };
  } catch {
    return { originLabel: rawUrl, protocol: "URL" };
  }
}

export function WorkspaceCard({
  workspace: ws,
  isBusy,
  onAttachTarget,
  onVerify,
  onToggleArchive,
  onDelete,
  onOpen,
}: WorkspaceCardProps) {
  const isArchived = ws.status === "archived";
  const isVerified = Boolean(ws.target?.is_verified);

  const [attaching, setAttaching] = useState(false);
  const [targetName, setTargetName] = useState(ws.name);
  const [targetUrl, setTargetUrl] = useState("");
  const [targetEnv, setTargetEnv] = useState<EnvironmentType>("staging");

  const targetMeta = ws.target ? parseTargetMeta(ws.target.base_url) : null;

  const statusLabel = isArchived
    ? "Archived"
    : !ws.target
      ? "Target required"
      : isVerified
        ? "Verified"
        : "Needs verification";

  async function submitAttach() {
    if (!targetUrl.trim()) return;
    await onAttachTarget(ws.id, {
      name: (targetName || "Primary Website").trim(),
      base_url: targetUrl.trim(),
      environment: targetEnv,
    });
    setTargetUrl("");
    setAttaching(false);
  }

  return (
    <article
      className={`group relative ml-5 flex flex-col justify-between rounded-2xl border py-5 pl-9 pr-5 transition-all duration-300 hover:border-primary/45 hover:shadow-lg ${
        isArchived ? "opacity-65" : ""
      }`}
      style={{
        backgroundColor: "var(--glass-bg)",
        borderColor: "var(--glass-border)",
      }}
    >
      <div
        className="pointer-events-none absolute -left-5 top-6 flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm transition-transform duration-300 group-hover:scale-105"
        style={{
          backgroundColor: "var(--card)",
          borderColor: isVerified
            ? "color-mix(in srgb, var(--teal) 55%, var(--glass-border))"
            : "var(--glass-border)",
        }}
      >
        {ws.target ? (
          <SiteFavicon
            url={ws.target.base_url}
            size={18}
            className="border-0 bg-transparent"
          />
        ) : (
          <span className="font-editorial text-sm text-muted-foreground">
            無
          </span>
        )}
      </div>

      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h2 className="truncate font-editorial text-xl font-normal tracking-tight">
              {ws.name}
            </h2>
            {ws.description && (
              <p className="line-clamp-1 text-xs text-muted-foreground">
                {ws.description}
              </p>
            )}
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-wide ${
              isArchived
                ? "border-border bg-muted text-muted-foreground"
                : isVerified
                  ? "border-[var(--teal)]/40 bg-[var(--teal)]/12 text-[var(--teal)]"
                  : "border-[var(--gold)]/45 bg-[var(--gold)]/15 text-foreground"
            }`}
          >
            {statusLabel}
          </span>
        </div>

        {ws.target && targetMeta ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border/65 bg-background/55 px-3 py-2 text-xs">
            <span className="truncate font-mono text-foreground/85">
              {targetMeta.originLabel}
            </span>
            <div className="flex shrink-0 items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="rounded bg-muted/80 px-1.5 py-0.5 font-mono">
                {targetMeta.protocol}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-muted/80 px-1.5 py-0.5 capitalize">
                <Lock className="h-2.5 w-2.5" />
                {ws.target.environment}
              </span>
            </div>
          </div>
        ) : attaching ? (
          <div className="space-y-2 rounded-xl border border-border bg-background/80 p-3">
            <Input
              value={targetName}
              onChange={(e) => setTargetName(e.target.value)}
              placeholder="Target label"
              className="h-8 text-xs"
            />
            <Input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com"
              className="h-8 text-xs"
            />
            <div className="flex items-center gap-2">
              <select
                value={targetEnv}
                onChange={(e) =>
                  setTargetEnv(e.target.value as EnvironmentType)
                }
                className="h-8 flex-1 rounded-md border border-input bg-background px-2 text-xs"
              >
                <option value="staging">staging</option>
                <option value="production">production</option>
              </select>
              <Button
                size="sm"
                className="h-8 rounded-full px-3 text-xs"
                disabled={isBusy || !targetUrl.trim()}
                onClick={() => void submitAttach()}
              >
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 rounded-full px-2.5 text-xs"
                disabled={isBusy}
                onClick={() => {
                  setTargetName(ws.name);
                  setTargetUrl("");
                  setAttaching(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-dashed border-border/80 px-3 py-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-[var(--gold)]" />
              Attach a URL to enable scanning
            </span>
            <button
              type="button"
              disabled={isBusy || isArchived}
              onClick={() => {
                setTargetName(ws.name);
                setAttaching(true);
              }}
              className="font-medium text-primary underline-offset-4 hover:underline disabled:opacity-40"
            >
              Link URL
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/50 pt-3.5">
        <div className="flex items-center gap-1">
          {ws.target && !isVerified && !isArchived && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onVerify(ws.id)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--teal)]/35 bg-[var(--teal)]/10 px-3 text-xs font-medium text-[var(--teal)] transition-colors hover:bg-[var(--teal)]/20 disabled:opacity-40"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verify domain
            </button>
          )}

          <button
            type="button"
            title={isArchived ? "Restore workspace" : "Archive workspace"}
            disabled={isBusy}
            onClick={() => onToggleArchive(ws)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/50 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground disabled:opacity-40"
          >
            {isArchived ? (
              <ArchiveRestore className="h-3.5 w-3.5" />
            ) : (
              <Archive className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            title="Delete workspace"
            disabled={isBusy}
            onClick={() => onDelete(ws)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/50 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={(e) => onOpen(ws.id, e)}
          className="group/btn relative inline-flex h-8 items-center gap-1.5 overflow-hidden rounded-full bg-primary pl-4 pr-3 text-xs font-medium text-primary-foreground shadow-sm transition-all duration-200 hover:pr-2.5 hover:shadow disabled:opacity-40"
        >
          <span>Enter</span>
          <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}
