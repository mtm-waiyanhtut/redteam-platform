"use client";

import { Radar } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWorkspaceStageMeta } from "@/config/navigation";
import { TargetLockCard } from "@/features/workspaces/components/TargetLockCard";
import { WorkspaceStageFrame } from "@/features/workspaces/components/WorkspaceStageFrame";

export function ScanStage({ workspaceId }: { workspaceId: string }) {
  const meta = getWorkspaceStageMeta("scan");

  return (
    <WorkspaceStageFrame
      workspaceId={workspaceId}
      title={meta.title}
      description={meta.description}
    >
      {({ workspace }) => (
        <div className="space-y-4">
          <TargetLockCard workspace={workspace} />

          <Card className="surface-glass border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-editorial text-lg font-normal">
                <Radar className="h-4 w-4 text-[var(--teal)]" />
                Scan Runner
              </CardTitle>
              <CardDescription>
                {workspace.status === "archived"
                  ? "Restore this workspace before starting new scans."
                  : workspace.target?.is_verified
                    ? "Target verified. Connect your Celery / ZAP / Nuclei runner here."
                    : "Verify the target under Configure Target before launching active scans."}
              </CardDescription>
            </CardHeader>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              No scan jobs queued yet.
            </CardContent>
          </Card>
        </div>
      )}
    </WorkspaceStageFrame>
  );
}
