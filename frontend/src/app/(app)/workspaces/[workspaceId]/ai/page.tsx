"use client";

import { useParams } from "next/navigation";
import { AiWorkspaceView } from "@/features/ai";
import { useWorkspaceSession } from "@/shared/hooks/useWorkspaceSession";

export default function WorkspaceAiPage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params.workspaceId;
  const { workspace } = useWorkspaceSession(workspaceId);

  return (
    <AiWorkspaceView
      workspaceId={workspaceId}
      targetUrl={workspace?.target?.base_url}
    />
  );
}
