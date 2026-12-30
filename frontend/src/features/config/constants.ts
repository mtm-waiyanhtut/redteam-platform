import type {
  EngineScanConfig,
  NucleiProtocol,
  NucleiSeverity,
  ScanLevel,
  ScanPresetId,
} from "./types";

export const SEVERITY_OPTIONS: { value: NucleiSeverity; label: string }[] = [
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
  { value: "info", label: "Info" },
];

export const PROTOCOL_OPTIONS: { value: NucleiProtocol; label: string }[] = [
  { value: "http", label: "HTTP" },
  { value: "dns", label: "DNS" },
  { value: "ssl", label: "SSL/TLS" },
  { value: "headless", label: "Headless" },
  { value: "javascript", label: "JS" },
  { value: "network", label: "Network" },
];

export const SCAN_LEVEL_OPTIONS: { value: ScanLevel; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export const NUCLEI_TAG_SUGGESTIONS = [
  "cves",
  "exposures",
  "misconfig",
  "technologies",
  "default-logins",
  "takeovers",
  "xss",
  "sqli",
];

export const SCAN_PRESETS: {
  id: Exclude<ScanPresetId, "custom">;
  title: string;
  summary: string;
}[] = [
  {
    id: "quick",
    title: "Quick Sweep",
    summary: "Low-strength ZAP + critical/high Nuclei checks.",
  },
  {
    id: "api",
    title: "API Audit",
    summary: "API-focused ZAP rules + HTTP/exposure Nuclei templates.",
  },
  {
    id: "auth-deep",
    title: "Auth Deep Scan",
    summary: "Session-verified ZAP crawl + inherited auth headers in Nuclei.",
  },
];

export const VERIFICATION_COPY: Record<
  "dns" | "meta" | "file",
  {
    label: string;
    instruction: string;
    sample: (token: string, host: string) => string;
  }
> = {
  dns: {
    label: "DNS TXT",
    instruction: "Add a TXT record on your target domain before verifying.",
    sample: (token, host) => `_redteam-verify.${host}  IN  TXT  "${token}"`,
  },
  meta: {
    label: "HTML Meta",
    instruction: "Place this meta tag inside <head> on the target root page.",
    sample: (token) =>
      `<meta name="redteam-verification" content="${token}" />`,
  },
  file: {
    label: "Well-Known File",
    instruction: "Serve the token at /.well-known/redteam-verify.txt.",
    sample: (token) => token,
  },
};

export function createDefaultConfig(
  workspaceId: string,
  baseUrl = "",
): EngineScanConfig {
  return {
    workspaceId,
    preset: "quick",
    target: {
      baseUrl,
      label: "Primary Target",
      environment: "staging",
      locked: Boolean(baseUrl),
      verified: false,
      verificationMethod: "dns",
      verificationToken: "rt_verify_9f4c2a81e7b0",
    },
    sharedScope: {
      includedPaths: ["/"],
      excludedPaths: ["/logout", "/static"],
      excludeRegexes: [],
      includeSubdomains: false,
      maxCrawlDepth: 4,
      maxRequestsPerSecond: 25,
      apiSpecUrl: "",
    },
    auth: {
      activeProfileId: "auth-default",
      sharedHeaders: [],
      profiles: [
        {
          id: "auth-default",
          name: "Staging Session Cookie",
          role: "user",
          method: "cookie",
          loginUrl: "",
          usernameField: "email",
          passwordField: "password",
          username: "",
          secretConfigured: true,
          loggedInRegex: "Account|Dashboard",
          loggedOutRegex: "Sign in|401",
          headers: [{ id: "h-1", key: "Cookie", value: "", secret: true }],
          status: "untested",
        },
      ],
    },
    network: {
      proxyUrl: "",
      caBundlePath: "",
      followRedirects: true,
      timeoutSeconds: 10,
    },
    zap: {
      enabled: true,
      contextName: "default-context",
      includeRegexes: [".*"],
      excludeRegexes: [".*logout.*"],
      structuralParams: ["csrf_token", "state"],
      sessionMode: "cookie",
      sessionScriptName: "",
      autoReauth: true,
      alertThreshold: "medium",
      attackStrength: "low",
      disabledRuleIds: [],
    },
    nuclei: {
      enabled: true,
      severities: ["critical", "high"],
      protocols: ["http", "ssl"],
      tags: ["cves", "exposures"],
      includeTags: [],
      excludeTags: ["dos", "fuzz"],
      excludeIds: [],
      rateLimit: 100,
      concurrency: 20,
      bulkSize: 25,
      retries: 1,
      resolvers: ["1.1.1.1", "9.9.9.9"],
      interactsh: {
        enabled: true,
        serverUrl: "",
        tokenConfigured: false,
      },
      inheritSharedAuth: true,
      variables: [],
      customTemplates: [],
    },
  };
}

export function applyPreset(
  prev: EngineScanConfig,
  preset: Exclude<ScanPresetId, "custom">,
): EngineScanConfig {
  if (preset === "quick") {
    return {
      ...prev,
      preset,
      zap: {
        ...prev.zap,
        enabled: true,
        attackStrength: "low",
        alertThreshold: "medium",
      },
      nuclei: {
        ...prev.nuclei,
        enabled: true,
        severities: ["critical", "high"],
        protocols: ["http", "ssl"],
        tags: ["cves", "exposures"],
        rateLimit: 100,
      },
    };
  }

  if (preset === "api") {
    return {
      ...prev,
      preset,
      zap: {
        ...prev.zap,
        enabled: true,
        attackStrength: "medium",
        alertThreshold: "medium",
        structuralParams: Array.from(
          new Set([...prev.zap.structuralParams, "timestamp", "nonce"]),
        ),
      },
      nuclei: {
        ...prev.nuclei,
        enabled: true,
        severities: ["critical", "high", "medium"],
        protocols: ["http"],
        tags: ["exposures", "misconfig"],
      },
    };
  }

  return {
    ...prev,
    preset: "auth-deep",
    zap: {
      ...prev.zap,
      enabled: true,
      attackStrength: "high",
      alertThreshold: "low",
      autoReauth: true,
    },
    nuclei: {
      ...prev.nuclei,
      enabled: true,
      severities: ["critical", "high", "medium", "low"],
      protocols: ["http", "headless"],
      tags: ["cves", "exposures", "misconfig"],
      inheritSharedAuth: true,
    },
  };
}
