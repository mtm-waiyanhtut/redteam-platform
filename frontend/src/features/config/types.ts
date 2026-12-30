export type EnvironmentKind = "staging" | "dev" | "production";
export type VerificationMethod = "dns" | "meta" | "file";
export type ScanPresetId = "quick" | "api" | "auth-deep" | "custom";

export type AuthMethod =
  | "none"
  | "cookie"
  | "bearer"
  | "header"
  | "form"
  | "json";

export type ZapAuthMethod = AuthMethod;
export type ZapSessionMode = "cookie" | "http" | "script" | "forced-user";
export type ScanLevel = "low" | "medium" | "high";
export type NucleiSeverity = "critical" | "high" | "medium" | "low" | "info";
export type NucleiProtocol =
  | "http"
  | "dns"
  | "ssl"
  | "headless"
  | "javascript"
  | "network";

export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
  secret?: boolean;
}

export interface AuthProfile {
  id: string;
  name: string;
  role: "anon" | "user" | "admin" | "service";
  method: AuthMethod;
  loginUrl: string;
  usernameField: string;
  passwordField: string;
  username: string;
  secretConfigured: boolean;
  loggedInRegex: string;
  loggedOutRegex: string;
  headers: KeyValuePair[];
  lastTestedAt?: string;
  status?: "untested" | "valid" | "failed";
}

export interface CustomNucleiTemplate {
  id: string;
  name: string;
  pathOrSource: string;
  enabled: boolean;
  tags: string[];
}

export interface EngineScanConfig {
  workspaceId: string;
  preset: ScanPresetId;

  target: {
    baseUrl: string;
    label: string;
    environment: EnvironmentKind;
    locked: boolean;
    verified: boolean;
    verificationMethod: VerificationMethod;
    verificationToken: string;
    lastVerifiedAt?: string;
  };

  sharedScope: {
    includedPaths: string[];
    excludedPaths: string[];
    excludeRegexes: string[];
    includeSubdomains: boolean;
    maxCrawlDepth: number;
    maxRequestsPerSecond: number;
    apiSpecUrl: string;
  };

  auth: {
    activeProfileId: string | null;
    profiles: AuthProfile[];
    sharedHeaders: KeyValuePair[];
  };

  network: {
    proxyUrl: string;
    caBundlePath: string;
    followRedirects: boolean;
    timeoutSeconds: number;
  };

  zap: {
    enabled: boolean;
    contextName: string;
    includeRegexes: string[];
    excludeRegexes: string[];
    structuralParams: string[];
    sessionMode: ZapSessionMode;
    sessionScriptName: string;
    autoReauth: boolean;
    alertThreshold: ScanLevel;
    attackStrength: ScanLevel;
    disabledRuleIds: string[];
    overrideProxyUrl?: string;
  };

  nuclei: {
    enabled: boolean;
    severities: NucleiSeverity[];
    protocols: NucleiProtocol[];
    tags: string[];
    includeTags: string[];
    excludeTags: string[];
    excludeIds: string[];
    rateLimit: number;
    concurrency: number;
    bulkSize: number;
    retries: number;
    resolvers: string[];
    interactsh: {
      enabled: boolean;
      serverUrl: string;
      tokenConfigured: boolean;
    };
    inheritSharedAuth: boolean;
    overrideProxyUrl?: string;
    variables: KeyValuePair[];
    customTemplates: CustomNucleiTemplate[];
  };
}

/** Backwards-compatible alias for existing imports */
export type TargetConfigState = EngineScanConfig;
