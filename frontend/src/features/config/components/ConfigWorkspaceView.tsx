"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Copy,
  Lock,
  ShieldAlert,
  Unlock,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { compileEnginePlan } from "../compiler";
import {
  applyPreset,
  createDefaultConfig,
  SCAN_PRESETS,
  VERIFICATION_COPY,
} from "../constants";
import type {
  EngineScanConfig,
  EnvironmentKind,
  ScanPresetId,
  VerificationMethod,
} from "../types";
import { NucleiConfigTab } from "./NucleiConfigTab";
import { SectionCard } from "./SectionCard";
import { TokenListEditor } from "./TokenListEditor";
import { ZapConfigTab } from "./ZapConfigTab";

interface Props {
  workspaceId: string;
  initialBaseUrl?: string;
  onSave?: (config: EngineScanConfig) => Promise<void> | void;
}

type TabKey = "overview" | "zap" | "nuclei" | "compiled";

export function ConfigWorkspaceView({
  workspaceId,
  initialBaseUrl,
  onSave,
}: Props) {
  const [config, setConfig] = useState<EngineScanConfig>(() =>
    createDefaultConfig(workspaceId, initialBaseUrl),
  );
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const compiled = useMemo(() => compileEnginePlan(config), [config]);

  const readiness = useMemo(
    () => [
      {
        label: "Target locked",
        ok: Boolean(config.target.baseUrl.trim()) && config.target.locked,
      },
      { label: "Ownership verified", ok: config.target.verified },
      {
        label: "Engines active",
        ok: config.zap.enabled || config.nuclei.enabled,
      },
      {
        label: "Auth selected",
        ok: Boolean(config.auth.activeProfileId),
      },
    ],
    [config],
  );

  const host = useMemo(() => {
    try {
      return new URL(config.target.baseUrl).host;
    } catch {
      return config.target.baseUrl || "target.local";
    }
  }, [config.target.baseUrl]);

  const verifyMeta = VERIFICATION_COPY[config.target.verificationMethod];
  const verifySnippet = verifyMeta.sample(
    config.target.verificationToken,
    host,
  );

  async function copySnippet() {
    await navigator.clipboard.writeText(verifySnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function verifyOwnership() {
    setConfig((prev) => ({
      ...prev,
      target: {
        ...prev.target,
        verified: true,
        locked: true,
        lastVerifiedAt: new Date().toLocaleTimeString(),
      },
    }));
  }

  async function handleSave() {
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSave?.(config);
      setSavedNotice("Configuration saved");
    } finally {
      setSaving(false);
    }
  }

  function handlePreset(preset: Exclude<ScanPresetId, "custom">) {
    setConfig((prev) => applyPreset(prev, preset));
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-28 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          {readiness.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  item.ok ? "bg-[var(--teal)]" : "bg-[var(--gold)]"
                }`}
              />
              <span
                className={
                  item.ok ? "text-foreground" : "text-muted-foreground"
                }
              >
                {item.label}
              </span>
            </span>
          ))}
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-xs text-[var(--teal)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {savedNotice}
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {SCAN_PRESETS.map((preset) => {
          const active = config.preset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePreset(preset.id)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? "border-primary/70 bg-primary/5"
                  : "border-border/80 bg-card/50 hover:bg-muted/30"
              }`}
            >
              <p className="text-sm font-medium text-foreground">
                {preset.title}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {preset.summary}
              </p>
            </button>
          );
        })}
      </div>

      <div className="inline-flex flex-wrap rounded-xl border border-border/80 bg-muted/40 p-1">
        {(
          [
            ["overview", "Shared & Target"],
            ["zap", "OWASP ZAP"],
            ["nuclei", "Nuclei"],
            ["compiled", "Compiled Plan"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === key
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-5">
          <SectionCard
            title="Target & Ownership"
            description="Lock the target URL and verify domain control before running active scans."
            badge={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    target: { ...prev.target, locked: !prev.target.locked },
                  }))
                }
                className="rounded-xl"
              >
                {config.target.locked ? (
                  <>
                    <Lock className="mr-1.5 h-3.5 w-3.5" />
                    Locked
                  </>
                ) : (
                  <>
                    <Unlock className="mr-1.5 h-3.5 w-3.5" />
                    Unlocked
                  </>
                )}
              </Button>
            }
          >
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="target-url">Base URL</Label>
                  <Input
                    id="target-url"
                    value={config.target.baseUrl}
                    disabled={config.target.locked}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        target: { ...prev.target, baseUrl: e.target.value },
                      }))
                    }
                    placeholder="https://staging.example.com"
                    className="rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="target-env">Environment</Label>
                  <select
                    id="target-env"
                    value={config.target.environment}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        target: {
                          ...prev.target,
                          environment: e.target.value as EnvironmentKind,
                        },
                      }))
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    <option value="staging">Staging</option>
                    <option value="dev">Development</option>
                    <option value="production">Production</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-border/70 bg-muted/25 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {(["dns", "meta", "file"] as VerificationMethod[]).map(
                      (m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              target: { ...prev.target, verificationMethod: m },
                            }))
                          }
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                            config.target.verificationMethod === m
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {VERIFICATION_COPY[m].label}
                        </button>
                      ),
                    )}
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={config.target.verified ? "outline" : "default"}
                    onClick={verifyOwnership}
                    className="rounded-xl"
                  >
                    {config.target.verified
                      ? "Re-verify ownership"
                      : "Verify ownership"}
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground">
                  {verifyMeta.instruction}
                </p>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background px-3 py-2 font-mono text-xs">
                  <span className="truncate">{verifySnippet}</span>
                  <button
                    type="button"
                    onClick={copySnippet}
                    className="inline-flex shrink-0 items-center gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                {!config.target.verified && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-[var(--gold)]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Active scanning remains gated until ownership is verified.
                  </p>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Shared Scope, API Spec & Egress"
            description="Applied across both OWASP ZAP and Nuclei so crawlers and templates never drift."
          >
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <TokenListEditor
                  label="Included paths"
                  placeholder="/api"
                  items={config.sharedScope.includedPaths}
                  onChange={(includedPaths) =>
                    setConfig((prev) => ({
                      ...prev,
                      preset: "custom",
                      sharedScope: { ...prev.sharedScope, includedPaths },
                    }))
                  }
                />
                <TokenListEditor
                  label="Excluded paths"
                  placeholder="/admin/logout"
                  items={config.sharedScope.excludedPaths}
                  onChange={(excludedPaths) =>
                    setConfig((prev) => ({
                      ...prev,
                      preset: "custom",
                      sharedScope: { ...prev.sharedScope, excludedPaths },
                    }))
                  }
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="api-spec">API spec URL</Label>
                  <Input
                    id="api-spec"
                    value={config.sharedScope.apiSpecUrl}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        sharedScope: {
                          ...prev.sharedScope,
                          apiSpecUrl: e.target.value,
                        },
                      }))
                    }
                    placeholder="https://target/openapi.json"
                    className="rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="scope-depth">Max crawl depth</Label>
                  <Input
                    id="scope-depth"
                    type="number"
                    min={1}
                    max={20}
                    value={config.sharedScope.maxCrawlDepth}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        sharedScope: {
                          ...prev.sharedScope,
                          maxCrawlDepth: Number(e.target.value) || 1,
                        },
                      }))
                    }
                    className="rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="scope-rps">Global max req/sec</Label>
                  <Input
                    id="scope-rps"
                    type="number"
                    min={1}
                    value={config.sharedScope.maxRequestsPerSecond}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        sharedScope: {
                          ...prev.sharedScope,
                          maxRequestsPerSecond: Number(e.target.value) || 1,
                        },
                      }))
                    }
                    className="rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="shared-proxy">Shared proxy</Label>
                  <Input
                    id="shared-proxy"
                    value={config.network.proxyUrl}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        network: { ...prev.network, proxyUrl: e.target.value },
                      }))
                    }
                    placeholder="http://127.0.0.1:8080"
                    className="rounded-xl font-mono text-xs"
                  />
                </div>
              </div>

              <label className="flex w-fit items-center gap-2.5 rounded-xl border border-border/70 px-3.5 py-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={config.sharedScope.includeSubdomains}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      sharedScope: {
                        ...prev.sharedScope,
                        includeSubdomains: e.target.checked,
                      },
                    }))
                  }
                  className="accent-primary"
                />
                <span>Include subdomains</span>
              </label>
            </div>
          </SectionCard>
        </div>
      )}

      {activeTab === "zap" && (
        <ZapConfigTab
          config={config}
          onChange={(next) => setConfig({ ...next, preset: "custom" })}
        />
      )}

      {activeTab === "nuclei" && (
        <NucleiConfigTab
          config={config}
          onChange={(next) => setConfig({ ...next, preset: "custom" })}
        />
      )}

      {activeTab === "compiled" && (
        <SectionCard
          title="Compiled Engine Payload"
          description="Normalized scan contract compiled from shared scope, auth, and engine tabs."
          badge={<Code2 className="h-4 w-4 text-muted-foreground" />}
        >
          <pre className="max-h-[480px] overflow-auto rounded-xl border border-border/70 bg-background p-4 font-mono text-xs leading-relaxed">
            {JSON.stringify(compiled, null, 2)}
          </pre>
        </SectionCard>
      )}

      <div className="sticky bottom-4 z-20 flex items-center justify-between gap-4 rounded-2xl border border-border/90 bg-card/90 px-5 py-3.5 backdrop-blur-xl">
        <span className="hidden text-xs text-muted-foreground sm:inline">
          Workspace{" "}
          <span className="font-mono text-foreground">{workspaceId}</span>
        </span>
        <div className="ml-auto flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={handleSave}
            className="rounded-full px-5"
          >
            {saving ? "Saving..." : "Save config"}
          </Button>
          <Link
            href={`/workspaces/${workspaceId}/scan`}
            className={cn(
              buttonVariants({ variant: "default" }),
              "rounded-full px-5",
            )}
          >
            Continue to scans
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
