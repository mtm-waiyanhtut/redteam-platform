"use client";

import { useParams } from "next/navigation";
import { ScanWorkspaceView } from "@/features/scan";
import { useWorkspaceSession } from "@/shared/hooks/useWorkspaceSession";

export default function WorkspaceScanPage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params.workspaceId;
  const { workspace } = useWorkspaceSession(workspaceId);

  return (
    <ScanWorkspaceView
      workspaceId={workspaceId}
      targetUrl={workspace?.target?.base_url}
    />
  );
}
