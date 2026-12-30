"use client";

import { KeyRound } from "lucide-react";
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

export function ConfigStage({ workspaceId }: { workspaceId: string }) {
  const meta = getWorkspaceStageMeta("config");

  return (
    <WorkspaceStageFrame
      workspaceId={workspaceId}
      title={meta.title}
      description={meta.description}
      showVerifyAction
    >
      {({ workspace }) => (
        <div className="space-y-4">
          <TargetLockCard workspace={workspace} />

          <Card className="surface-glass border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-editorial text-lg font-normal">
                <KeyRound className="h-4 w-4 text-[var(--gold)]" />
                Credentials Vault
              </CardTitle>
              <CardDescription>
                Workspace-scoped login secrets and headers for authenticated
                runs.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {workspace.description || "No workspace notes recorded."}
            </CardContent>
          </Card>
        </div>
      )}
    </WorkspaceStageFrame>
  );
}
