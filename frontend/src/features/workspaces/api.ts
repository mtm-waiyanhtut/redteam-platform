import { fetchWithRefresh } from "@/features/auth/api";
import type { AuthResponse } from "@/features/auth/types";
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
  accessToken: string | null,
  init: RequestInit = {},
  onTokens?: (tokens: AuthResponse) => void,
): Promise<T> {
  const res = await fetchWithRefresh(path, accessToken, init, onTokens);
  if (!res.ok) {
    throw new Error(await parseApiError(res));
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function listWorkspaces(
  accessToken: string | null,
  onTokens?: (tokens: AuthResponse) => void,
): Promise<WorkspaceResponse[]> {
  return workspaceFetch<WorkspaceResponse[]>(
    "/api/v1/workspaces",
    accessToken,
    { method: "GET" },
    onTokens,
  );
}

export function createWorkspace(
  payload: WorkspaceCreateInput,
  accessToken: string | null,
  onTokens?: (tokens: AuthResponse) => void,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>(
    "/api/v1/workspaces",
    accessToken,
    { method: "POST", body: JSON.stringify(payload) },
    onTokens,
  );
}

export function updateWorkspace(
  workspaceId: string,
  payload: WorkspaceUpdateInput,
  accessToken: string | null,
  onTokens?: (tokens: AuthResponse) => void,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}`,
    accessToken,
    { method: "PATCH", body: JSON.stringify(payload) },
    onTokens,
  );
}

export function upsertWorkspaceTarget(
  workspaceId: string,
  payload: WorkspaceTargetInput,
  accessToken: string | null,
  onTokens?: (tokens: AuthResponse) => void,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}/target`,
    accessToken,
    { method: "PUT", body: JSON.stringify(payload) },
    onTokens,
  );
}

export function verifyWorkspaceTarget(
  workspaceId: string,
  accessToken: string | null,
  onTokens?: (tokens: AuthResponse) => void,
): Promise<WorkspaceResponse> {
  return workspaceFetch<WorkspaceResponse>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}/verify`,
    accessToken,
    { method: "POST" },
    onTokens,
  );
}

export function deleteWorkspace(
  workspaceId: string,
  accessToken: string | null,
  onTokens?: (tokens: AuthResponse) => void,
): Promise<void> {
  return workspaceFetch<void>(
    `/api/v1/workspaces/${encodeURIComponent(workspaceId)}`,
    accessToken,
    { method: "DELETE" },
    onTokens,
  );
}
