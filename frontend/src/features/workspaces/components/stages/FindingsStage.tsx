"use client";

import { SearchCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWorkspaceStageMeta } from "@/config/navigation";
import { WorkspaceStageFrame } from "@/features/workspaces/components/WorkspaceStageFrame";

export function FindingsStage({ workspaceId }: { workspaceId: string }) {
  const meta = getWorkspaceStageMeta("findings");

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
              <SearchCheck className="h-4 w-4 text-primary" />
              Findings Ledger
            </CardTitle>
            <CardDescription>
              Filterable vulnerability table, severity counts, and evidence
              drawer.
            </CardDescription>
          </CardHeader>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No findings recorded yet.
          </CardContent>
        </Card>
      )}
    </WorkspaceStageFrame>
  );
}
