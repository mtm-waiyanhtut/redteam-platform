import type { EngineScanConfig } from "./types";

export interface CompiledEnginePlan {
  zap: {
    enabled: boolean;
    contextName: string;
    includeRegexes: string[];
    excludeRegexes: string[];
    apiSpecUrl: string | null;
    authProfileId: string | null;
    sessionMode: string;
    autoReauth: boolean;
    alertThreshold: string;
    attackStrength: string;
    proxyUrl: string | null;
    disabledRuleIds: string[];
  } | null;
  nuclei: {
    enabled: boolean;
    targets: string[];
    severities: string[];
    protocols: string[];
    tags: string[];
    includeTags: string[];
    excludeTags: string[];
    excludeIds: string[];
    rateLimit: number;
    concurrency: number;
    bulkSize: number;
    retries: number;
    proxyUrl: string | null;
    oastEnabled: boolean;
    inheritedHeaderKeys: string[];
    customTemplateCount: number;
  } | null;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function compileEnginePlan(
  config: EngineScanConfig,
): CompiledEnginePlan {
  const effectiveProxy = config.network.proxyUrl.trim() || null;
  const activeAuth = config.auth.profiles.find(
    (p) => p.id === config.auth.activeProfileId,
  );

  const mergedExcludes = Array.from(
    new Set([
      ...config.sharedScope.excludedPaths.map((p) => `.*${escapeRegex(p)}.*`),
      ...config.sharedScope.excludeRegexes,
      ...config.zap.excludeRegexes,
    ]),
  );

  const inheritedHeaderKeys = config.nuclei.inheritSharedAuth
    ? Array.from(
        new Set([
          ...config.auth.sharedHeaders.map((h) => h.key).filter(Boolean),
          ...(activeAuth?.headers.map((h) => h.key).filter(Boolean) ?? []),
        ]),
      )
    : [];

  return {
    zap: config.zap.enabled
      ? {
          enabled: true,
          contextName: config.zap.contextName,
          includeRegexes: config.zap.includeRegexes,
          excludeRegexes: mergedExcludes,
          apiSpecUrl: config.sharedScope.apiSpecUrl.trim() || null,
          authProfileId: activeAuth?.id ?? null,
          sessionMode: config.zap.sessionMode,
          autoReauth: config.zap.autoReauth,
          alertThreshold: config.zap.alertThreshold,
          attackStrength: config.zap.attackStrength,
          proxyUrl: config.zap.overrideProxyUrl?.trim() || effectiveProxy,
          disabledRuleIds: config.zap.disabledRuleIds,
        }
      : null,
    nuclei: config.nuclei.enabled
      ? {
          enabled: true,
          targets: config.target.baseUrl ? [config.target.baseUrl] : [],
          severities: config.nuclei.severities,
          protocols: config.nuclei.protocols,
          tags: config.nuclei.tags,
          includeTags: config.nuclei.includeTags,
          excludeTags: config.nuclei.excludeTags,
          excludeIds: config.nuclei.excludeIds,
          rateLimit: Math.min(
            config.nuclei.rateLimit,
            config.sharedScope.maxRequestsPerSecond * 6,
          ),
          concurrency: config.nuclei.concurrency,
          bulkSize: config.nuclei.bulkSize,
          retries: config.nuclei.retries,
          proxyUrl: config.nuclei.overrideProxyUrl?.trim() || effectiveProxy,
          oastEnabled: config.nuclei.interactsh.enabled,
          inheritedHeaderKeys,
          customTemplateCount: config.nuclei.customTemplates.filter(
            (t) => t.enabled,
          ).length,
        }
      : null,
  };
}
