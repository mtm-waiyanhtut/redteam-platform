"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import type { WorkspaceResponse } from "@/features/workspaces/types";
import { useWorkspaceSession } from "@/shared/hooks/useWorkspaceSession";

interface Props {
  workspaceId: string;
  title: string;
  description: string;
  showVerifyAction?: boolean;
  actions?: React.ReactNode;
  children: (ctx: {
    workspace: WorkspaceResponse;
    refresh: () => Promise<void>;
  }) => React.ReactNode;
}

export function WorkspaceStageFrame({
  workspaceId,
  title,
  description,
  showVerifyAction,
  actions,
  children,
}: Props) {
  const { workspace, loading, verifying, error, refresh, verifyTarget } =
    useWorkspaceSession(workspaceId);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-6 py-8">
        <div className="h-24 animate-pulse rounded-2xl border border-border/70 bg-card/60" />
        <div className="h-80 animate-pulse rounded-2xl border border-border/70 bg-card/60" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-6 py-8">
        <Alert variant="destructive">
          <AlertDescription>{error ?? "Workspace not found."}</AlertDescription>
        </Alert>
        <Link
          href="/workspaces"
          className={buttonVariants({
            variant: "outline",
            className: "rounded-full",
          })}
        >
          Back to Workspaces
        </Link>
      </div>
    );
  }

  const canVerify =
    showVerifyAction &&
    workspace.status !== "archived" &&
    workspace.target &&
    !workspace.target.is_verified;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <div className="space-y-3">
        <Link
          href="/workspaces"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Workspaces
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-editorial text-3xl font-normal">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {canVerify && (
              <Button
                onClick={() => void verifyTarget()}
                disabled={verifying}
                className="rounded-full gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                {verifying ? "Verifying..." : "Verify Target"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {children({ workspace, refresh })}
    </div>
  );
}
