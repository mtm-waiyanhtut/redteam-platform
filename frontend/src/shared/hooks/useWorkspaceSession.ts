"use client";

import { useCallback, useEffect, useState } from "react";
import { getStoredAccessToken, storeAuthTokens } from "@/features/auth/api";
import type { AuthResponse } from "@/features/auth/types";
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

  const handleTokens = useCallback((tokens: AuthResponse) => {
    storeAuthTokens(tokens);
  }, []);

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
      const token = getStoredAccessToken();
      const items = await listWorkspaces(token, handleTokens);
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
  }, [workspaceId, handleTokens]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const verifyTarget = useCallback(async () => {
    if (!workspace) return;
    setVerifying(true);
    setError(null);
    try {
      const token = getStoredAccessToken();
      const updated = await verifyWorkspaceTarget(
        workspace.id,
        token,
        handleTokens,
      );
      setWorkspace(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify target.");
    } finally {
      setVerifying(false);
    }
  }, [workspace, handleTokens]);

  return { workspace, loading, verifying, error, refresh, verifyTarget };
}
