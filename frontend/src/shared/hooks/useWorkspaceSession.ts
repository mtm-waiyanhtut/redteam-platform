"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listWorkspaces,
  verifyWorkspaceTarget,
} from "@/features/workspaces/api";
import type { WorkspaceResponse } from "@/features/workspaces/types";

export function useWorkspaceSession(workspaceId: string | null) {
  const [workspace, setWorkspace] = useState<WorkspaceResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(workspaceId));
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!workspaceId) {
      setWorkspace(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const items = await listWorkspaces();
      const found = items.find((item) => item.id === workspaceId) ?? null;
      setWorkspace(found);
      if (!found) setError("Workspace not found.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load workspace.",
      );
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const verifyTarget = useCallback(async () => {
    if (!workspace) return;
    setVerifying(true);
    setError(null);
    try {
      const updated = await verifyWorkspaceTarget(workspace.id);
      setWorkspace(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify target.");
    } finally {
      setVerifying(false);
    }
  }, [workspace]);

  return { workspace, loading, verifying, error, refresh, verifyTarget };
}
