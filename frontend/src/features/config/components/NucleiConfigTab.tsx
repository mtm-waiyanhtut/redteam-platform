"use client";

import { useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NUCLEI_TAG_SUGGESTIONS,
  PROTOCOL_OPTIONS,
  SEVERITY_OPTIONS,
} from "../constants";
import type {
  EngineScanConfig,
  NucleiProtocol,
  NucleiSeverity,
} from "../types";
import { CustomTemplateModal } from "./CustomTemplateModal";
import { KeyValueEditor } from "./KeyValueEditor";
import { SectionCard } from "./SectionCard";
import { TokenListEditor } from "./TokenListEditor";

interface Props {
  config: EngineScanConfig;
  onChange: (next: EngineScanConfig) => void;
}

export function NucleiConfigTab({ config, onChange }: Props) {
  const { nuclei } = config;
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  function toggleSeverity(sev: NucleiSeverity) {
    const exists = nuclei.severities.includes(sev);
    const next = exists
      ? nuclei.severities.filter((s) => s !== sev)
      : [...nuclei.severities, sev];
    onChange({ ...config, nuclei: { ...nuclei, severities: next } });
  }

  function toggleProtocol(proto: NucleiProtocol) {
    const exists = nuclei.protocols.includes(proto);
    const next = exists
      ? nuclei.protocols.filter((p) => p !== proto)
      : [...nuclei.protocols, proto];
    onChange({ ...config, nuclei: { ...nuclei, protocols: next } });
  }

  function toggleTag(tag: string) {
    const exists = nuclei.tags.includes(tag);
    const next = exists
      ? nuclei.tags.filter((t) => t !== tag)
      : [...nuclei.tags, tag];
    onChange({ ...config, nuclei: { ...nuclei, tags: next } });
  }

  return (
    <div className="space-y-5">
      <SectionCard
        title="Template Selection"
        description="Filter Nuclei templates by severity, protocol, tags, or custom YAML."
        badge={
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={nuclei.enabled}
                onChange={(e) =>
                  onChange({
                    ...config,
                    nuclei: { ...nuclei, enabled: e.target.checked },
                  })
                }
                className="accent-primary"
              />
              <span>Enabled</span>
            </label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTemplateModalOpen(true)}
              className="rounded-xl"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Custom template
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-medium text-foreground">
              Severities
            </span>
            <div className="flex flex-wrap gap-2">
              {SEVERITY_OPTIONS.map((opt) => {
                const active = nuclei.severities.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleSeverity(opt.value)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/80 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-foreground">
              Protocols
            </span>
            <div className="flex flex-wrap gap-2">
              {PROTOCOL_OPTIONS.map((opt) => {
                const active = nuclei.protocols.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleProtocol(opt.value)}
                    className={`rounded-lg border px-3 py-1 font-mono text-xs transition-colors ${
                      active
                        ? "border-primary/60 bg-primary/10 text-foreground"
                        : "border-border/70 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-foreground">
              Template tags
            </span>
            <div className="flex flex-wrap gap-1.5">
              {NUCLEI_TAG_SUGGESTIONS.map((tag) => {
                const active = nuclei.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                      active
                        ? "border-primary/50 bg-primary/10 text-foreground"
                        : "border-border/70 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <TokenListEditor
              label="Include tags"
              placeholder="cve-2025"
              items={nuclei.includeTags}
              onChange={(includeTags) =>
                onChange({ ...config, nuclei: { ...nuclei, includeTags } })
              }
            />
            <TokenListEditor
              label="Exclude tags"
              placeholder="dos"
              items={nuclei.excludeTags}
              onChange={(excludeTags) =>
                onChange({ ...config, nuclei: { ...nuclei, excludeTags } })
              }
            />
            <TokenListEditor
              label="Exclude template IDs"
              placeholder="http-missing-security-headers"
              items={nuclei.excludeIds}
              onChange={(excludeIds) =>
                onChange({ ...config, nuclei: { ...nuclei, excludeIds } })
              }
            />
          </div>

          {nuclei.customTemplates.length > 0 && (
            <div className="space-y-2 border-t border-border/60 pt-4">
              <span className="text-xs font-medium text-foreground">
                Custom templates ({nuclei.customTemplates.length})
              </span>
              <div className="space-y-1.5">
                {nuclei.customTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex items-center justify-between rounded-xl border border-border/70 px-3.5 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{tpl.name}</p>
                      <p className="truncate font-mono text-[11px] text-muted-foreground">
                        {tpl.pathOrSource}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={tpl.enabled}
                      onChange={(e) =>
                        onChange({
                          ...config,
                          nuclei: {
                            ...nuclei,
                            customTemplates: nuclei.customTemplates.map(
                              (item) =>
                                item.id === tpl.id
                                  ? { ...item, enabled: e.target.checked }
                                  : item,
                            ),
                          },
                        })
                      }
                      className="accent-primary"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Throughput, Auth & OAST">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="nuc-rate">Rate limit (req/s)</Label>
            <Input
              id="nuc-rate"
              type="number"
              min={1}
              value={nuclei.rateLimit}
              onChange={(e) =>
                onChange({
                  ...config,
                  nuclei: {
                    ...nuclei,
                    rateLimit: Number(e.target.value) || 1,
                  },
                })
              }
              className="rounded-xl font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nuc-conc">Concurrency</Label>
            <Input
              id="nuc-conc"
              type="number"
              min={1}
              value={nuclei.concurrency}
              onChange={(e) =>
                onChange({
                  ...config,
                  nuclei: {
                    ...nuclei,
                    concurrency: Number(e.target.value) || 1,
                  },
                })
              }
              className="rounded-xl font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nuc-proxy">Override proxy</Label>
            <Input
              id="nuc-proxy"
              value={nuclei.overrideProxyUrl ?? ""}
              onChange={(e) =>
                onChange({
                  ...config,
                  nuclei: { ...nuclei, overrideProxyUrl: e.target.value },
                })
              }
              placeholder={config.network.proxyUrl || "http://127.0.0.1:8080"}
              className="rounded-xl font-mono text-xs"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <label className="flex items-center gap-2 rounded-xl border border-border/70 px-3.5 py-2 text-xs">
            <input
              type="checkbox"
              checked={nuclei.inheritSharedAuth}
              onChange={(e) =>
                onChange({
                  ...config,
                  nuclei: { ...nuclei, inheritSharedAuth: e.target.checked },
                })
              }
              className="accent-primary"
            />
            <span>Inherit shared auth headers</span>
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-border/70 px-3.5 py-2 text-xs">
            <input
              type="checkbox"
              checked={nuclei.interactsh.enabled}
              onChange={(e) =>
                onChange({
                  ...config,
                  nuclei: {
                    ...nuclei,
                    interactsh: {
                      ...nuclei.interactsh,
                      enabled: e.target.checked,
                    },
                  },
                })
              }
              className="accent-primary"
            />
            <span>Interactsh / OOB callbacks</span>
          </label>
        </div>

        {nuclei.interactsh.enabled && (
          <div className="mt-4 max-w-md space-y-1.5">
            <Label htmlFor="oast-server">
              Interactsh server URL (optional)
            </Label>
            <Input
              id="oast-server"
              value={nuclei.interactsh.serverUrl}
              onChange={(e) =>
                onChange({
                  ...config,
                  nuclei: {
                    ...nuclei,
                    interactsh: {
                      ...nuclei.interactsh,
                      serverUrl: e.target.value,
                    },
                  },
                })
              }
              placeholder="https://oast.internal.local"
              className="rounded-xl font-mono text-xs"
            />
          </div>
        )}
      </SectionCard>

      <div className="rounded-2xl border border-border/80 bg-card/50">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-4 text-sm font-medium text-foreground"
        >
          <span>Advanced runtime (resolvers, bulk size, variables)</span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${
              advancedOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {advancedOpen && (
          <div className="space-y-4 border-t border-border/60 p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nuc-bulk">Bulk size</Label>
                <Input
                  id="nuc-bulk"
                  type="number"
                  min={1}
                  value={nuclei.bulkSize}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      nuclei: {
                        ...nuclei,
                        bulkSize: Number(e.target.value) || 1,
                      },
                    })
                  }
                  className="rounded-xl font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nuc-retries">Retries</Label>
                <Input
                  id="nuc-retries"
                  type="number"
                  min={0}
                  value={nuclei.retries}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      nuclei: {
                        ...nuclei,
                        retries: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="rounded-xl font-mono text-xs"
                />
              </div>
            </div>

            <TokenListEditor
              label="DNS resolvers"
              placeholder="1.1.1.1"
              items={nuclei.resolvers}
              onChange={(resolvers) =>
                onChange({ ...config, nuclei: { ...nuclei, resolvers } })
              }
            />

            <KeyValueEditor
              title="Template variables"
              keyPlaceholder="Variable"
              valuePlaceholder="Value"
              pairs={nuclei.variables}
              onChange={(variables) =>
                onChange({ ...config, nuclei: { ...nuclei, variables } })
              }
            />
          </div>
        )}
      </div>

      <CustomTemplateModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        onAdd={(tpl) =>
          onChange({
            ...config,
            nuclei: {
              ...nuclei,
              customTemplates: [...nuclei.customTemplates, tpl],
            },
          })
        }
      />
    </div>
  );
}
