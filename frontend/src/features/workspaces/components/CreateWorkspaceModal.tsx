"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EnvironmentType, WorkspaceCreateInput } from "../types";

interface Props {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: WorkspaceCreateInput) => Promise<void>;
}

export function CreateWorkspaceModal({
  open,
  submitting,
  onClose,
  onSubmit,
}: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [includeTarget, setIncludeTarget] = useState(true);
  const [targetName, setTargetName] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [environment, setEnvironment] = useState<EnvironmentType>("staging");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Workspace name is required.");
      return;
    }

    let target: WorkspaceCreateInput["target"] = null;
    if (includeTarget) {
      if (!targetName.trim() || !baseUrl.trim()) {
        setError("Website label and URL are required when attaching a target.");
        return;
      }
      target = {
        name: targetName.trim(),
        base_url: baseUrl.trim(),
        environment,
      };
    }

    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        target,
      });
      setName("");
      setDescription("");
      setTargetName("");
      setBaseUrl("");
      setEnvironment("staging");
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create workspace.",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-md">
      <Card
        className="w-full max-w-lg border-[var(--glass-border)] shadow-xl"
        style={{ backgroundColor: "var(--card)" }}
      >
        <CardHeader className="flex flex-row items-start justify-between border-b border-border/70 pb-4">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.22em] text-primary">
              New Workspace
            </p>
            <CardTitle className="font-editorial text-2xl font-normal">
              Create Workspace
            </CardTitle>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </CardHeader>

        <CardContent className="pt-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ws-name">Workspace Name</Label>
              <Input
                id="ws-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Juice Shop Lab"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ws-desc">Notes / Description</Label>
              <Input
                id="ws-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Local staging assessment"
              />
            </div>

            <div className="rounded-xl border border-border/80 bg-muted/40 p-3.5 space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-sm font-medium">
                <span>Attach one website target</span>
                <input
                  type="checkbox"
                  checked={includeTarget}
                  onChange={(e) => setIncludeTarget(e.target.checked)}
                  className="h-4 w-4 accent-[var(--primary)]"
                />
              </label>
              <p className="text-xs text-muted-foreground">
                Each workspace holds at most one website. The URL is locked once
                saved so scan history stays consistent.
              </p>

              {includeTarget && (
                <div className="space-y-3 pt-1">
                  <div className="space-y-1.5">
                    <Label htmlFor="target-name">Website Label</Label>
                    <Input
                      id="target-name"
                      value={targetName}
                      onChange={(e) => setTargetName(e.target.value)}
                      placeholder="OWASP Juice Shop"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="target-url">Base URL</Label>
                      <Input
                        id="target-url"
                        type="url"
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        placeholder="http://127.0.0.1:3000"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="target-env">Environment</Label>
                      <select
                        id="target-env"
                        value={environment}
                        onChange={(e) =>
                          setEnvironment(e.target.value as EnvironmentType)
                        }
                        className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm text-foreground"
                      >
                        <option value="staging">staging</option>
                        <option value="production">production</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={submitting}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-full"
              >
                {submitting ? "Creating..." : "Create Workspace"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
