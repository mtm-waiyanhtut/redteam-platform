"use client";

import { Sparkles } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWorkspaceStageMeta } from "@/config/navigation";
import { WorkspaceStageFrame } from "@/features/workspaces/components/WorkspaceStageFrame";

export function AiStage({ workspaceId }: { workspaceId: string }) {
  const meta = getWorkspaceStageMeta("ai");

  return (
    <WorkspaceStageFrame
      workspaceId={workspaceId}
      title={meta.title}
      description={meta.description}
    >
      {() => (
        <Card className="surface-glass border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-editorial text-lg font-normal">
              <Sparkles className="h-4 w-4 text-[var(--gold)]" />
              AI Triage Queue
            </CardTitle>
            <CardDescription>
              Prioritization, deduplication, and remediation guidance.
            </CardDescription>
          </CardHeader>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No AI triage runs yet.
          </CardContent>
        </Card>
      )}
    </WorkspaceStageFrame>
  );
}
