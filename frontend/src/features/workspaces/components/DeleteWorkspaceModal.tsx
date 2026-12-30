"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkspaceResponse } from "@/features/workspaces/types";

interface DeleteWorkspaceModalProps {
  target: WorkspaceResponse | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteWorkspaceModal({
  target,
  busy,
  onClose,
  onConfirm,
}: DeleteWorkspaceModalProps) {
  if (!target) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-md">
      <Card
        className="w-full max-w-md border-[var(--glass-border)] shadow-xl"
        style={{ backgroundColor: "var(--card)" }}
      >
        <CardHeader className="flex flex-row items-start justify-between border-b border-border/70 pb-4">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.22em] text-destructive">
              Permanent Action
            </p>
            <CardTitle className="font-editorial text-2xl font-normal">
              Delete Workspace
            </CardTitle>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Delete{" "}
            <span className="font-medium text-foreground">{target.name}</span>{" "}
            and all linked scan history?
          </p>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={busy}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-full"
              disabled={busy}
              onClick={onConfirm}
            >
              {busy ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
