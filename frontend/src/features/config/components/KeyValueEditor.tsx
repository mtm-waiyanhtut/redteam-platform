"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { KeyValuePair } from "../types";

interface Props {
  title: string;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  pairs: KeyValuePair[];
  onChange: (next: KeyValuePair[]) => void;
}

export function KeyValueEditor({
  title,
  keyPlaceholder = "Header / Key",
  valuePlaceholder = "Value",
  pairs,
  onChange,
}: Props) {
  function addRow() {
    onChange([
      ...pairs,
      { id: crypto.randomUUID(), key: "", value: "", secret: false },
    ]);
  }

  function updateRow(id: string, patch: Partial<KeyValuePair>) {
    onChange(pairs.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function removeRow(id: string) {
    onChange(pairs.filter((row) => row.id !== id));
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">{title}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addRow}
          className="h-7 rounded-lg px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add entry
        </Button>
      </div>

      {pairs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border/70 px-3.5 py-2.5 text-xs text-muted-foreground">
          No entries configured.
        </p>
      ) : (
        <div className="space-y-2">
          {pairs.map((row) => (
            <div key={row.id} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <Input
                value={row.key}
                onChange={(e) => updateRow(row.id, { key: e.target.value })}
                placeholder={keyPlaceholder}
                className="h-9 rounded-xl font-mono text-xs"
              />
              <Input
                type={row.secret ? "password" : "text"}
                value={row.value}
                onChange={(e) => updateRow(row.id, { value: e.target.value })}
                placeholder={valuePlaceholder}
                className="h-9 rounded-xl font-mono text-xs"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeRow(row.id)}
                aria-label="Remove entry"
                className="h-9 w-9 rounded-xl text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
