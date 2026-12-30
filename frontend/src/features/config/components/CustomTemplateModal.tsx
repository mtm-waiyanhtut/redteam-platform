"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomNucleiTemplate } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (tpl: CustomNucleiTemplate) => void;
}

export function CustomTemplateModal({ open, onClose, onAdd }: Props) {
  const [name, setName] = useState("");
  const [pathOrSource, setPathOrSource] = useState("");
  const [tagsRaw, setTagsRaw] = useState("custom, exposures");

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !pathOrSource.trim()) return;
    onAdd({
      id: crypto.randomUUID(),
      name: name.trim(),
      pathOrSource: pathOrSource.trim(),
      enabled: true,
      tags: tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setName("");
    setPathOrSource("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between border-b border-border/70 pb-3">
          <h3 className="font-editorial text-lg text-foreground">
            Add Nuclei Template
          </h3>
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
          <div className="space-y-1.5">
            <Label htmlFor="tpl-name">Template name</Label>
            <Input
              id="tpl-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Internal Auth Bypass"
              className="rounded-xl"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tpl-path">Path or YAML source</Label>
            <Input
              id="tpl-path"
              value={pathOrSource}
              onChange={(e) => setPathOrSource(e.target.value)}
              placeholder="/templates/custom/auth-check.yaml"
              className="rounded-xl font-mono text-xs"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tpl-tags">Tags (comma-separated)</Label>
            <Input
              id="tpl-tags"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              className="rounded-xl font-mono text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button type="submit" className="rounded-full px-5">
              Add template
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
