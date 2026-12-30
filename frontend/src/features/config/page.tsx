"use client";

import { useParams } from "next/navigation";
import { ConfigWorkspaceView } from "@/features/config";
import { useWorkspaceSession } from "@/shared/hooks/useWorkspaceSession";

export default function WorkspaceConfigPage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params.workspaceId;
  const { workspace } = useWorkspaceSession(workspaceId);

  return (
    <ConfigWorkspaceView
      workspaceId={workspaceId}
      initialBaseUrl={workspace?.target?.base_url}
    />
  );
}
