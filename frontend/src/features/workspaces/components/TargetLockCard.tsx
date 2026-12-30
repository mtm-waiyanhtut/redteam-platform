"use client";

import { Globe, Lock } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { TargetStatusBadge } from "@/features/workspaces/components/TargetStatusBadge";
import type { WorkspaceResponse } from "@/features/workspaces/types";

interface Props {
  workspace: WorkspaceResponse;
}

export function TargetLockCard({ workspace }: Props) {
  const target = workspace.target;

  return (
    <Card className="surface-glass overflow-hidden rounded-2xl border">
      <CardHeader className="space-y-2 pb-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 font-editorial text-lg font-medium">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--teal)]/10">
              <Globe className="h-4 w-4 text-[var(--teal)]" />
            </span>
            Target Website
          </CardTitle>

          {target && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Lock className="h-3 w-3" />
              Locked
            </span>
          )}
        </div>

        <CardDescription>
          {target
            ? "The website assigned to this assessment."
            : "No website has been assigned to this workspace yet."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {target ? (
          <div className="flex flex-col gap-4 rounded-xl border border-border/70 bg-background/55 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card">
                <Globe className="h-5 w-5 text-[var(--teal)]" />
              </div>

              <div className="min-w-0 space-y-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {target.name}
                </p>

                <p className="break-all font-mono text-xs text-muted-foreground">
                  {target.base_url}
                </p>

                <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  {target.environment}
                </span>
              </div>
            </div>

            <TargetStatusBadge isVerified={target.is_verified} size="md" />
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-border/80 bg-background/35 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted/70">
              <Globe className="h-5 w-5 text-muted-foreground" />
            </div>

            <div>
              <p className="text-sm font-medium">No target attached</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Attach a website from the workspace overview.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
