"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  fetchWithRefresh,
  getStoredAccessToken,
  storeAuthTokens,
} from "@/features/auth/api";
import type { AuthResponse } from "@/features/auth/types";

interface CurrentUser {
  id?: string;
  email?: string;
  role?: string;
}

export default function SettingsPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTokens = useCallback((tokens: AuthResponse) => {
    storeAuthTokens(tokens);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadMe() {
      try {
        const token = getStoredAccessToken();
        const res = await fetchWithRefresh(
          "/api/v1/auth/me",
          token,
          { method: "GET" },
          handleTokens,
        );
        if (!res.ok) return;
        const data = (await res.json()) as CurrentUser;
        if (!cancelled) setUser(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load account details.",
          );
        }
      }
    }
    void loadMe();
    return () => {
      cancelled = true;
    };
  }, [handleTokens]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-primary">
          Preferences
        </p>
        <h1 className="font-editorial text-3xl font-normal">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account session and platform-wide defaults without needing
          a workspace.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card
        style={{
          backgroundColor: "var(--glass-bg)",
          borderColor: "var(--glass-border)",
        }}
      >
        <CardHeader>
          <CardTitle className="font-editorial text-xl font-normal">
            Account
          </CardTitle>
          <CardDescription>
            Signed-in identity from your active session.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-border/70 bg-background/60 p-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Email
            </p>
            <p className="mt-1 font-medium">{user?.email ?? "Loading..."}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/60 p-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Role
            </p>
            <p className="mt-1 font-medium capitalize">
              {user?.role ?? "member"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card
        style={{
          backgroundColor: "var(--glass-bg)",
          borderColor: "var(--glass-border)",
        }}
      >
        <CardHeader>
          <CardTitle className="font-editorial text-xl font-normal">
            AI Triage &amp; Scanners
          </CardTitle>
          <CardDescription>
            Global provider defaults (OpenAI, Anthropic, or OpenAI-compatible
            endpoints) can be wired here next.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Theme switching is available anytime from the sidebar or top header.
        </CardContent>
      </Card>
    </div>
  );
}
