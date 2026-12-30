"use client";

import { useParams } from "next/navigation";
import { FindingsWorkspaceView } from "@/features/findings";
import { useWorkspaceSession } from "@/shared/hooks/useWorkspaceSession";

export default function WorkspaceFindingsPage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params.workspaceId;
  const { workspace } = useWorkspaceSession(workspaceId);

  return (
    <FindingsWorkspaceView
      workspaceId={workspaceId}
      targetUrl={workspace?.target?.base_url}
    />
  );
}
