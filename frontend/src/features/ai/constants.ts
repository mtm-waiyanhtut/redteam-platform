import type { AiProviderKey, AiTriageItem, TriageVerdict } from "./types";

export const PROVIDER_MODELS: Record<
  AiProviderKey,
  { label: string; defaultModel: string }
> = {
  openai: { label: "OpenAI", defaultModel: "gpt-4.1-mini" },
  anthropic: { label: "Anthropic", defaultModel: "claude-sonnet-4-5" },
  openai_compatible: {
    label: "OpenAI-Compatible (Local / vLLM)",
    defaultModel: "qwen2.5-coder-32b",
  },
};

export const VERDICT_LABELS: Record<TriageVerdict, string> = {
  true_positive: "True Positive",
  likely_fp: "Likely FP",
  needs_review: "Needs Review",
  duplicate: "Duplicate",
};

export function createSeedTriageItems(baseUrl: string): AiTriageItem[] {
  const origin = baseUrl?.trim()
    ? baseUrl.trim().replace(/\/+$/, "")
    : "https://staging.example.com";
  return [
    {
      id: "t-1",
      findingId: "f-101",
      title: "Broken Object Level Authorization on User Token Endpoint",
      endpointPath: "/api/v1/tokens",
      severity: "critical",
      provider: "anthropic",
      model: "claude-sonnet-4-5",
      verdict: "true_positive",
      fpProbability: 8,
      exploitabilityScore: 9.2,
      clusterKey: "authz-idor-api-v1",
      summary:
        "Confirmed cross-tenant token enumeration without tenant-bound subject verification.",
      attackChain: `Authenticate as user A -> replay session header against ${origin}/api/v1/tokens -> read foreign token metadata.`,
      patchSnippet:
        'if token.owner_id != current_user.id:\n    raise HTTPException(status_code=403, detail="Forbidden")',
      approvedForReport: true,
    },
    {
      id: "t-2",
      findingId: "f-102",
      title: "Missing Anti-CSRF Token on Auth Form",
      endpointPath: "/api/v1/auth/login",
      severity: "high",
      provider: "openai",
      model: "gpt-4.1-mini",
      verdict: "needs_review",
      fpProbability: 34,
      exploitabilityScore: 6.4,
      clusterKey: "session-csrf-auth",
      summary:
        "Login route uses JSON/form hybrid handling; verify whether Bearer-only clients reject cookie auth.",
      attackChain: `Host attacker form targeting ${origin}/api/v1/auth/login if cookies are auto-attached.`,
      patchSnippet: "Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Strict",
      approvedForReport: false,
    },
    {
      id: "t-3",
      findingId: "f-104",
      title: "Exposed OpenAPI Specification",
      endpointPath: "/openapi.json",
      severity: "info",
      provider: "openai_compatible",
      model: "qwen2.5-coder-32b",
      verdict: "likely_fp",
      fpProbability: 86,
      exploitabilityScore: 1.5,
      clusterKey: "docs-surface",
      summary:
        "Intentional staging documentation artifact; contains no secrets or internal credentials.",
      attackChain:
        "Passive schema disclosure only; low standalone exploit value.",
      patchSnippet:
        "// Gate /openapi.json behind environment === 'development' if needed",
      approvedForReport: false,
    },
  ];
}
