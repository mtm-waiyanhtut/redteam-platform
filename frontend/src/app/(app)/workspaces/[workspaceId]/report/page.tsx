"use client";

import { useParams } from "next/navigation";
import { ReportWorkspaceView } from "@/features/report";
import { useWorkspaceSession } from "@/shared/hooks/useWorkspaceSession";

export default function WorkspaceReportPage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params.workspaceId;
  const { workspace } = useWorkspaceSession(workspaceId);

  return (
    <ReportWorkspaceView
      workspaceId={workspaceId}
      workspaceName={workspace?.name}
      targetUrl={workspace?.target?.base_url}
    />
  );
}
