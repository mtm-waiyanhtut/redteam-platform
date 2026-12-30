"use client";

import { FileDown } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWorkspaceStageMeta } from "@/config/navigation";
import { WorkspaceStageFrame } from "@/features/workspaces/components/WorkspaceStageFrame";

export function ReportStage({ workspaceId }: { workspaceId: string }) {
  const meta = getWorkspaceStageMeta("report");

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
              <FileDown className="h-4 w-4 text-[var(--teal)]" />
              Export Center
            </CardTitle>
            <CardDescription>
              Executive summaries, JSON/SARIF artifacts, and Markdown briefs.
            </CardDescription>
          </CardHeader>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No exports generated yet.
          </CardContent>
        </Card>
      )}
    </WorkspaceStageFrame>
  );
}
