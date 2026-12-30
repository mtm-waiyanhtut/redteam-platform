"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { EyeOff, Plus, Search } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStoredAccessToken, storeAuthTokens } from "@/features/auth/api";
import type { AuthResponse } from "@/features/auth/types";
import {
  createWorkspace,
  deleteWorkspace,
  listWorkspaces,
  updateWorkspace,
  upsertWorkspaceTarget,
  verifyWorkspaceTarget,
} from "@/features/workspaces/api";
import { CreateWorkspaceModal } from "@/features/workspaces/components/CreateWorkspaceModal";
import { DeleteWorkspaceModal } from "@/features/workspaces/components/DeleteWorkspaceModal";
import { WorkspaceCard } from "@/features/workspaces/components/WorkspaceCard";
import {
  type StatusFilter,
  WorkspaceStatsBar,
} from "@/features/workspaces/components/WorkspaceStatsBar";
import type {
  EnvironmentType,
  WorkspaceCreateInput,
  WorkspaceResponse,
} from "@/features/workspaces/types";

export default function WorkspacesPage() {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<WorkspaceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceResponse | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [hideArchived, setHideArchived] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");

  const handleTokens = useCallback((tokens: AuthResponse) => {
    storeAuthTokens(tokens);
  }, []);

  const refreshList = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const token = getStoredAccessToken();
      const data = await listWorkspaces(token, handleTokens);
      setWorkspaces(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load workspaces.",
      );
    } finally {
      setLoading(false);
    }
  }, [handleTokens]);

  useEffect(() => {
    void refreshList();
  }, [refreshList]);

  const counts = useMemo(() => {
    const total = workspaces.length;
    const archived = workspaces.filter((w) => w.status === "archived").length;
    const active = total - archived;
    const verified = workspaces.filter(
      (w) => w.status !== "archived" && w.target?.is_verified,
    ).length;
    const attached = workspaces.filter((w) => Boolean(w.target)).length;
    return { total, active, verified, archived, attached };
  }, [workspaces]);

  const visibleWorkspaces = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workspaces.filter((ws) => {
      const isArchived = ws.status === "archived";
      if (hideArchived && filter !== "archived" && isArchived) return false;
      if (filter === "active" && isArchived) return false;
      if (filter === "archived" && !isArchived) return false;
      if (filter === "verified" && (isArchived || !ws.target?.is_verified)) {
        return false;
      }

      if (!q) return true;
      return (
        ws.name.toLowerCase().includes(q) ||
        ws.description.toLowerCase().includes(q) ||
        (ws.target?.name.toLowerCase().includes(q) ?? false) ||
        (ws.target?.base_url.toLowerCase().includes(q) ?? false)
      );
    });
  }, [workspaces, search, hideArchived, filter]);

  function handleOpenWorkspace(
    workspaceId: string,
    _event: MouseEvent<HTMLElement>,
  ) {
    router.push(`/workspaces/${workspaceId}`);
  }

  async function handleCreate(payload: WorkspaceCreateInput) {
    setCreating(true);
    setError(null);
    try {
      const token = getStoredAccessToken();
      const created = await createWorkspace(payload, token, handleTokens);
      setWorkspaces((prev) => [
        created,
        ...prev.filter((w) => w.id !== created.id),
      ]);
      setSearch("");
      if (filter === "archived" || filter === "verified") {
        setFilter("all");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleAttachTarget(
    workspaceId: string,
    payload: { name: string; base_url: string; environment: EnvironmentType },
  ) {
    setBusyId(workspaceId);
    setError(null);
    try {
      const token = getStoredAccessToken();
      const updated = await upsertWorkspaceTarget(
        workspaceId,
        payload,
        token,
        handleTokens,
      );
      setWorkspaces((prev) =>
        prev.map((w) => (w.id === workspaceId ? updated : w)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to attach website.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerify(workspaceId: string) {
    setBusyId(workspaceId);
    setError(null);
    try {
      const token = getStoredAccessToken();
      const updated = await verifyWorkspaceTarget(
        workspaceId,
        token,
        handleTokens,
      );
      setWorkspaces((prev) =>
        prev.map((w) => (w.id === workspaceId ? updated : w)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to verify website.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleArchive(ws: WorkspaceResponse) {
    const nextStatus = ws.status === "archived" ? "active" : "archived";
    setBusyId(ws.id);
    setError(null);
    try {
      const token = getStoredAccessToken();
      const updated = await updateWorkspace(
        ws.id,
        { status: nextStatus },
        token,
        handleTokens,
      );
      setWorkspaces((prev) => prev.map((w) => (w.id === ws.id ? updated : w)));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update workspace status.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const workspaceId = deleteTarget.id;

    setBusyId(workspaceId);
    setError(null);
    try {
      const token = getStoredAccessToken();
      await deleteWorkspace(workspaceId, token, handleTokens);
      setWorkspaces((prev) => prev.filter((w) => w.id !== workspaceId));
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete workspace.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.24em] text-primary">
            領域 · Assessment Spaces
          </p>
          <h1 className="font-editorial text-3xl font-normal tracking-tight sm:text-4xl">
            Workspaces
          </h1>
        </div>

        <Button
          onClick={() => setModalOpen(true)}
          className="rounded-full gap-2 px-5"
        >
          <Plus className="h-4 w-4" />
          New Workspace
        </Button>
      </div>

      <WorkspaceStatsBar
        total={counts.total}
        active={counts.active}
        verified={counts.verified}
        archived={counts.archived}
        attached={counts.attached}
        activeFilter={filter}
        onSelectFilter={(next) => {
          setFilter(next);
          if (next === "archived") setHideArchived(false);
        }}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by workspace, host, or URL..."
            className="rounded-full bg-background/70 pl-10"
          />
        </div>

        {filter !== "archived" && counts.archived > 0 && (
          <button
            type="button"
            onClick={() => setHideArchived((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:self-auto ${
              hideArchived
                ? "border-[var(--teal)]/40 bg-secondary/80 text-secondary-foreground"
                : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" />
            {hideArchived
              ? `${counts.archived} archived hidden`
              : "Showing archived"}
          </button>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-x-5 gap-y-8 md:grid-cols-2">
          {[0, 1].map((n) => (
            <div
              key={n}
              className="mt-6 h-48 animate-pulse rounded-2xl border border-border/70 bg-card/60"
            />
          ))}
        </div>
      ) : visibleWorkspaces.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border py-14 text-center"
          style={{
            backgroundColor: "var(--glass-bg)",
            borderColor: "var(--glass-border)",
          }}
        >
          <p className="font-editorial text-xl">No matching workspaces</p>
          {hideArchived && counts.archived > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => {
                setHideArchived(false);
                setFilter("archived");
              }}
            >
              Show Archived
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-x-5 gap-y-8 md:grid-cols-2">
          {visibleWorkspaces.map((ws) => (
            <WorkspaceCard
              key={ws.id}
              workspace={ws}
              isBusy={busyId === ws.id}
              onAttachTarget={handleAttachTarget}
              onVerify={handleVerify}
              onToggleArchive={handleToggleArchive}
              onDelete={setDeleteTarget}
              onOpen={handleOpenWorkspace}
            />
          ))}
        </div>
      )}

      <CreateWorkspaceModal
        open={modalOpen}
        submitting={creating}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />

      <DeleteWorkspaceModal
        target={deleteTarget}
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
