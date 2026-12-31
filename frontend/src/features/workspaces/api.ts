import { fetchWithRefresh } from "@/features/auth/api";
import type {
  WorkspaceCreateInput,
  WorkspaceResponse,
  WorkspaceTargetInput,
  WorkspaceUpdateInput,
} from "./types";

async function parseApiError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.detail)) {
      const msgs = data.detail
        .map((item: { msg?: string }) => item?.msg)
        .filter(Boolean);
      if (msgs.length) return msgs.join("; ");
    }
    if (typeof data?.error?.message === "string") return data.error.message;
  } catch {
    // ignore parse failure
  }
  return `Request failed (${res.status})`;
}

async function workspaceFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetchWithRefresh(path, init);
  if (!res.ok) {
    throw new Error(await parseApiError(res));
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function listWorkspaces(): Promise<WorkspaceResponse[]> {
  return workspaceFetch<WorkspaceResponse[]>("/api/v1/workspaces", {
    method: "GET",
  });
}

export function createWorkspace(
  payload: WorkspaceCreateInput,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>("/api/v1/workspaces", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateWorkspace(
  workspaceId: string,
  payload: WorkspaceUpdateInput,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}`,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
}

export function upsertWorkspaceTarget(
  workspaceId: string,
  payload: WorkspaceTargetInput,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}/target`,
    { method: "PUT", body: JSON.stringify(payload) },
  );
}

export function verifyWorkspaceTarget(
  workspaceId: string,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}/verify`,
    { method: "POST" },
  );
}

export function deleteWorkspace(workspaceId: string): Promise<void> {
  return workspaceFetch<void>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}`,
    { method: "DELETE" },
  );
}
