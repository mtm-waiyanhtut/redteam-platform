"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Lock, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import type { WorkspaceResponse } from "@/features/workspaces/types";

export interface TopbarMeta {
  eyebrow: string;
  eyebrowHref?: string;
  title: string;
  detail: string;
}

interface ContextTopbarProps {
  meta: TopbarMeta;
  workspace: WorkspaceResponse | null;
  showWorkspaceBadge: boolean;
  onOpenMobile: () => void;
}

function formatHost(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname && parsed.pathname !== "/"
      ? `${parsed.host}${parsed.pathname.replace(/\/$/, "")}`
      : parsed.host;
  } catch {
    return url;
  }
}

export function ContextTopbar({
  meta,
  workspace,
  showWorkspaceBadge,
  onOpenMobile,
}: ContextTopbarProps) {
  const [copied, setCopied] = useState(false);

  const target = workspace?.target;
  const host = target?.base_url ? formatHost(target.base_url) : null;

  async function handleCopyTarget() {
    if (!target?.base_url) return;
    try {
      await navigator.clipboard.writeText(target.base_url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <header className="shell-topbar sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border/70 px-4 backdrop-blur-md lg:px-7">
      {/* Left: Mobile trigger + Unified breadcrumb + Locked target */}
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="-ml-1.5 h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:bg-muted/60 hover:text-foreground lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap items-center gap-1.5 text-sm normal-case tracking-normal sm:gap-2">
            <BreadcrumbItem className="hidden shrink-0 sm:inline-flex">
              {meta.eyebrowHref ? (
                <BreadcrumbLink
                  render={<Link href={meta.eyebrowHref} />}
                  className="rounded-md px-1.5 py-0.5 text-sm font-normal normal-case tracking-normal text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  {meta.eyebrow}
                </BreadcrumbLink>
              ) : (
                <span className="px-1.5 py-0.5 text-sm font-normal normal-case tracking-normal text-muted-foreground">
                  {meta.eyebrow}
                </span>
              )}
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden sm:inline-flex [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:text-muted-foreground/45" />

            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate px-1 py-0.5 text-sm font-medium normal-case tracking-normal text-foreground">
                {meta.title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {showWorkspaceBadge && host && (
          <button
            type="button"
            onClick={handleCopyTarget}
            title={`Copy target URL: ${target?.base_url}`}
            className="group hidden max-w-[260px] cursor-pointer items-center gap-1.5 rounded-lg border border-border/60 bg-muted/35 px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-border hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 md:inline-flex"
          >
            <Lock className="h-3 w-3 shrink-0 text-muted-foreground/75" />
            <span className="truncate">{host}</span>
            {copied ? (
              <Check className="h-3 w-3 shrink-0 text-[var(--teal)]" />
            ) : (
              <Copy className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-75" />
            )}
          </button>
        )}
      </div>

      {/* Right: Target verification + Environment + Theme */}
      <div className="flex shrink-0 items-center gap-2.5">
        {showWorkspaceBadge && target && (
          <div className="hidden items-center gap-2 pr-1 sm:flex">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                target.is_verified
                  ? "border-[var(--teal)]/30 bg-[var(--teal)]/10 text-[var(--teal)]"
                  : "border-[var(--gold)]/30 bg-[var(--gold)]/10 text-[var(--gold)]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  target.is_verified ? "bg-[var(--teal)]" : "bg-[var(--gold)]"
                }`}
              />
              {target.is_verified ? "Verified" : "Unverified"}
            </span>

            {target.environment && (
              <span className="rounded-md border border-border/60 bg-muted/45 px-2 py-0.5 text-xs font-normal capitalize text-muted-foreground">
                {target.environment}
              </span>
            )}
          </div>
        )}

        <ThemeToggle />
      </div>
    </header>
  );
}
