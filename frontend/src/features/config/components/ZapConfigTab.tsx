"use client";

import { useState } from "react";
import { Plus, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SCAN_LEVEL_OPTIONS } from "../constants";
import type {
  AuthProfile,
  EngineScanConfig,
  ScanLevel,
  ZapSessionMode,
} from "../types";
import { AuthProfileModal } from "./AuthProfileModal";
import { KeyValueEditor } from "./KeyValueEditor";
import { SectionCard } from "./SectionCard";
import { TokenListEditor } from "./TokenListEditor";

interface Props {
  config: EngineScanConfig;
  onChange: (next: EngineScanConfig) => void;
}

export function ZapConfigTab({ config, onChange }: Props) {
  const { zap, auth } = config;
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<AuthProfile | null>(
    null,
  );

  function saveProfile(profile: AuthProfile) {
    const exists = auth.profiles.some((p) => p.id === profile.id);
    const nextProfiles = exists
      ? auth.profiles.map((p) => (p.id === profile.id ? profile : p))
      : [...auth.profiles, profile];

    onChange({
      ...config,
      auth: {
        ...auth,
        profiles: nextProfiles,
        activeProfileId: auth.activeProfileId ?? profile.id,
      },
    });
  }

  function testProfile(id: string) {
    onChange({
      ...config,
      auth: {
        ...auth,
        profiles: auth.profiles.map((p) =>
          p.id === id ? { ...p, status: "valid", lastTestedAt: "Just now" } : p,
        ),
      },
    });
  }

  return (
    <div className="space-y-5">
      <SectionCard
        title="Context & Structural Parameters"
        description="Defines what OWASP ZAP treats as a single application boundary."
        badge={
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={zap.enabled}
              onChange={(e) =>
                onChange({
                  ...config,
                  zap: { ...zap, enabled: e.target.checked },
                })
              }
              className="accent-primary"
            />
            <span>Enabled</span>
          </label>
        }
      >
        <div className="space-y-4">
          <div className="max-w-sm space-y-1.5">
            <Label htmlFor="zap-context">Context name</Label>
            <Input
              id="zap-context"
              value={zap.contextName}
              onChange={(e) =>
                onChange({
                  ...config,
                  zap: { ...zap, contextName: e.target.value },
                })
              }
              className="rounded-xl font-mono text-xs"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <TokenListEditor
              label="Include in context (regex)"
              placeholder="https://staging\.example\.com/.*"
              items={zap.includeRegexes}
              onChange={(includeRegexes) =>
                onChange({ ...config, zap: { ...zap, includeRegexes } })
              }
            />
            <TokenListEditor
              label="Exclude from context (regex)"
              placeholder=".*logout.*"
              items={zap.excludeRegexes}
              onChange={(excludeRegexes) =>
                onChange({ ...config, zap: { ...zap, excludeRegexes } })
              }
            />
          </div>

          <TokenListEditor
            label="Structural parameters"
            description="Ignored during crawl deduplication"
            placeholder="csrf_token"
            items={zap.structuralParams}
            onChange={(structuralParams) =>
              onChange({ ...config, zap: { ...zap, structuralParams } })
            }
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Authentication & Session Management"
        description="Shared auth profiles across ZAP and Nuclei, plus ZAP session handling."
        badge={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingProfile(null);
              setModalOpen(true);
            }}
            className="rounded-xl"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            New profile
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {auth.profiles.map((profile) => {
              const selected = auth.activeProfileId === profile.id;
              return (
                <div
                  key={profile.id}
                  onClick={() =>
                    onChange({
                      ...config,
                      auth: { ...auth, activeProfileId: profile.id },
                    })
                  }
                  className={`cursor-pointer rounded-xl border p-3.5 transition-colors ${
                    selected
                      ? "border-primary/60 bg-primary/5"
                      : "border-border/80 hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {profile.name}
                      </p>
                      <p className="font-mono text-[11px] uppercase text-muted-foreground">
                        {profile.role} · {profile.method}
                        {profile.lastTestedAt ? ` · ${profile.status}` : ""}
                      </p>
                    </div>
                    <div
                      className="flex gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => testProfile(profile.id)}
                        className="h-7 px-2 text-xs"
                      >
                        <ShieldCheck className="mr-1 h-3.5 w-3.5 text-[var(--teal)]" />
                        Test
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingProfile(profile);
                          setModalOpen(true);
                        }}
                        className="h-7 px-2 text-xs"
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="zap-session">Session mode</Label>
              <select
                id="zap-session"
                value={zap.sessionMode}
                onChange={(e) =>
                  onChange({
                    ...config,
                    zap: {
                      ...zap,
                      sessionMode: e.target.value as ZapSessionMode,
                    },
                  })
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="cookie">Cookie-based</option>
                <option value="http">HTTP Auth</option>
                <option value="script">Script-based</option>
                <option value="forced-user">Forced user</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="zap-script">Session script (optional)</Label>
              <Input
                id="zap-script"
                value={zap.sessionScriptName}
                onChange={(e) =>
                  onChange({
                    ...config,
                    zap: { ...zap, sessionScriptName: e.target.value },
                  })
                }
                placeholder="jwt-refresh.js"
                className="rounded-xl font-mono text-xs"
              />
            </div>

            <label className="flex items-center gap-2.5 self-end rounded-xl border border-border/70 px-3.5 py-2.5 text-xs">
              <input
                type="checkbox"
                checked={zap.autoReauth}
                onChange={(e) =>
                  onChange({
                    ...config,
                    zap: { ...zap, autoReauth: e.target.checked },
                  })
                }
                className="accent-primary"
              />
              <span>Auto re-authenticate</span>
            </label>
          </div>

          <KeyValueEditor
            title="Shared Auth Headers"
            pairs={auth.sharedHeaders}
            onChange={(sharedHeaders) =>
              onChange({ ...config, auth: { ...auth, sharedHeaders } })
            }
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Scan Policy, Rules & Proxy"
        badge={<SlidersHorizontal className="h-4 w-4 text-muted-foreground" />}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="zap-threshold">Alert threshold</Label>
              <select
                id="zap-threshold"
                value={zap.alertThreshold}
                onChange={(e) =>
                  onChange({
                    ...config,
                    zap: {
                      ...zap,
                      alertThreshold: e.target.value as ScanLevel,
                    },
                  })
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {SCAN_LEVEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="zap-strength">Attack strength</Label>
              <select
                id="zap-strength"
                value={zap.attackStrength}
                onChange={(e) =>
                  onChange({
                    ...config,
                    zap: {
                      ...zap,
                      attackStrength: e.target.value as ScanLevel,
                    },
                  })
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {SCAN_LEVEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="zap-proxy">Override proxy</Label>
              <Input
                id="zap-proxy"
                value={zap.overrideProxyUrl ?? ""}
                onChange={(e) =>
                  onChange({
                    ...config,
                    zap: { ...zap, overrideProxyUrl: e.target.value },
                  })
                }
                placeholder={config.network.proxyUrl || "http://127.0.0.1:8080"}
                className="rounded-xl font-mono text-xs"
              />
            </div>
          </div>

          <TokenListEditor
            label="Disabled rule IDs"
            placeholder="10021"
            items={zap.disabledRuleIds}
            onChange={(disabledRuleIds) =>
              onChange({ ...config, zap: { ...zap, disabledRuleIds } })
            }
          />
        </div>
      </SectionCard>

      <AuthProfileModal
        open={modalOpen}
        initial={editingProfile}
        onClose={() => setModalOpen(false)}
        onSave={saveProfile}
      />
    </div>
  );
}
