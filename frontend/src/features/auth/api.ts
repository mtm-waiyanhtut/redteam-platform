import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  UserResponse,
} from "./types";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  ""
).replace(/\/+$/, "");

async function parseError(res: Response): Promise<string> {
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

async function authFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) throw new Error(await parseError(res));
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function loginRequest(payload: LoginInput): Promise<AuthResponse> {
  return authFetch<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function registerRequest(
  payload: Pick<RegisterInput, "email" | "password">,
): Promise<UserResponse> {
  return authFetch<UserResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function refreshRequest(): Promise<AuthResponse> {
  return authFetch<AuthResponse>("/api/v1/auth/refresh", {
    method: "POST",
  });
}

export function logoutRequest(): Promise<void> {
  return authFetch<void>("/api/v1/auth/logout", {
    method: "POST",
  });
}

export function meRequest(): Promise<UserResponse> {
  return authFetch<UserResponse>("/api/v1/auth/me", {
    method: "GET",
  });
}

let refreshPromise: Promise<AuthResponse> | null = null;

export async function refreshOnce(): Promise<AuthResponse> {
  if (!refreshPromise) {
    refreshPromise = refreshRequest().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function fetchWithRefresh(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const makeReq = () =>
    fetch(`${BASE_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });

  let res = await makeReq();
  if (res.status !== 401) return res;

  try {
    await refreshOnce();
    res = await makeReq();
  } catch {
    // caller handles 401 redirect
  }
  return res;
}
