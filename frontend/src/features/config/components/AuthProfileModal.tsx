"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyValueEditor } from "./KeyValueEditor";
import type { AuthMethod, AuthProfile } from "../types";

interface Props {
  open: boolean;
  initial?: AuthProfile | null;
  onClose: () => void;
  onSave: (profile: AuthProfile) => void;
}

const AUTH_METHODS: { value: AuthMethod; label: string }[] = [
  { value: "cookie", label: "Cookie / Session" },
  { value: "form", label: "Form Login" },
  { value: "json", label: "JSON / API Login" },
  { value: "bearer", label: "Bearer Token" },
  { value: "header", label: "Custom Header" },
  { value: "none", label: "Unauthenticated" },
];

function makeBlankProfile(): AuthProfile {
  return {
    id: crypto.randomUUID(),
    name: "",
    role: "user",
    method: "form",
    loginUrl: "",
    usernameField: "email",
    passwordField: "password",
    username: "",
    secretConfigured: false,
    loggedInRegex: "",
    loggedOutRegex: "",
    headers: [],
    status: "untested",
  };
}

export function AuthProfileModal({ open, initial, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<AuthProfile>(() =>
    initial ? { ...initial } : makeBlankProfile(),
  );

  useEffect(() => {
    if (open) {
      setDraft(initial ? { ...initial } : makeBlankProfile());
    }
  }, [open, initial]);

  if (!open) return null;

  const needsLoginForm = draft.method === "form" || draft.method === "json";
  const needsVerification = draft.method !== "none";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.name.trim()) return;
    onSave({ ...draft, name: draft.name.trim() });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-lg">
        <div className="mb-5 flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <h3 className="font-editorial text-lg text-foreground">
              {initial ? "Edit Auth Profile" : "New Auth Profile"}
            </h3>
            <p className="text-xs text-muted-foreground">
              Secrets are write-only and stored server-side after save.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="auth-name">Profile name</Label>
              <Input
                id="auth-name"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Staging Admin"
                className="rounded-xl"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="auth-role">Role</Label>
              <select
                id="auth-role"
                value={draft.role}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    role: e.target.value as AuthProfile["role"],
                  })
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="anon">Anon</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="service">Service</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="auth-method">Method</Label>
            <select
              id="auth-method"
              value={draft.method}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  method: e.target.value as AuthMethod,
                })
              }
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              {AUTH_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {needsLoginForm && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="auth-login-url">Login endpoint URL</Label>
                <Input
                  id="auth-login-url"
                  value={draft.loginUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, loginUrl: e.target.value })
                  }
                  placeholder="https://staging.example.com/api/auth/login"
                  className="rounded-xl font-mono text-xs"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="auth-user">Username / Email</Label>
                  <Input
                    id="auth-user"
                    value={draft.username}
                    onChange={(e) =>
                      setDraft({ ...draft, username: e.target.value })
                    }
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="auth-secret">
                    {draft.secretConfigured
                      ? "Replace secret (optional)"
                      : "Password / Token"}
                  </Label>
                  <Input
                    id="auth-secret"
                    type="password"
                    placeholder={
                      draft.secretConfigured
                        ? "•••••••• (saved)"
                        : "Enter secret"
                    }
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        secretConfigured:
                          Boolean(e.target.value) || draft.secretConfigured,
                      })
                    }
                    className="rounded-xl"
                  />
                </div>
              </div>
            </>
          )}

          {needsVerification && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="auth-in">Logged-in regex</Label>
                <Input
                  id="auth-in"
                  value={draft.loggedInRegex}
                  onChange={(e) =>
                    setDraft({ ...draft, loggedInRegex: e.target.value })
                  }
                  placeholder="Dashboard|Logout"
                  className="rounded-xl font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="auth-out">Logged-out regex</Label>
                <Input
                  id="auth-out"
                  value={draft.loggedOutRegex}
                  onChange={(e) =>
                    setDraft({ ...draft, loggedOutRegex: e.target.value })
                  }
                  placeholder="Sign in|401"
                  className="rounded-xl font-mono text-xs"
                />
              </div>
            </div>
          )}

          <KeyValueEditor
            title="Auth Headers / Cookies"
            pairs={draft.headers}
            onChange={(headers) => setDraft({ ...draft, headers })}
          />

          <div className="flex justify-end gap-2 border-t border-border/70 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button type="submit" className="rounded-full px-5">
              Save profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
