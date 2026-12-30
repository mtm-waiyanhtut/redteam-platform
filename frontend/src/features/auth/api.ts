import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  UserResponse,
} from "./types";

export const ACCESS_TOKEN_KEY = "rt_access_token";
export const REFRESH_TOKEN_KEY = "rt_refresh_token";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  ""
).replace(/\/+$/, "");

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function storeAuthTokens(
  tokens: Pick<AuthResponse, "access_token" | "refresh_token">,
): void {
  if (typeof window === "undefined") return;
  if (tokens.access_token) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);
  }
  if (tokens.refresh_token) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
  }
}

export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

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

export function refreshRequest(
  refreshToken?: string | null,
): Promise<AuthResponse> {
  const token = refreshToken ?? getStoredRefreshToken();
  return authFetch<AuthResponse>("/api/v1/auth/refresh", {
    method: "POST",
    body: JSON.stringify(token ? { refresh_token: token } : {}),
  });
}

export function logoutRequest(
  accessToken: string,
  refreshToken?: string | null,
): Promise<void> {
  const token = refreshToken ?? getStoredRefreshToken();
  return authFetch<void>("/api/v1/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(token ? { refresh_token: token } : {}),
  });
}

export function meRequest(accessToken: string): Promise<UserResponse> {
  return authFetch<UserResponse>("/api/v1/auth/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

let refreshPromise: Promise<AuthResponse> | null = null;

export async function refreshOnce(
  storedRefreshToken?: string | null,
): Promise<AuthResponse> {
  if (!refreshPromise) {
    refreshPromise = refreshRequest(storedRefreshToken)
      .then((rotated) => {
        storeAuthTokens(rotated);
        return rotated;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function fetchWithRefresh(
  path: string,
  accessToken: string | null,
  init: RequestInit = {},
  onTokens?: (tokens: AuthResponse) => void,
): Promise<Response> {
  const makeReq = (token: string | null) =>
    fetch(`${BASE_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers ?? {}),
      },
    });

  let res = await makeReq(accessToken);
  if (res.status !== 401) return res;

  try {
    const rotated = await refreshOnce(getStoredRefreshToken());
    onTokens?.(rotated);
    res = await makeReq(rotated.access_token);
  } catch {
    // caller handles 401 redirect
  }
  return res;
}
