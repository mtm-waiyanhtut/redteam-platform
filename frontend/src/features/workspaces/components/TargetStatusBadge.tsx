"use client";

import { CheckCircle2, ShieldAlert } from "lucide-react";

interface Props {
  isVerified: boolean;
  environment?: string | null;
  showEnvironment?: boolean;
  size?: "sm" | "md";
}

export function TargetStatusBadge({
  isVerified,
  environment,
  showEnvironment = false,
  size = "sm",
}: Props) {
  const iconClass = size === "md" ? "h-3.5 w-3.5" : "h-3 w-3";

  const paddingClass =
    size === "md" ? "px-3 py-1.5 text-xs" : "px-2.5 py-1 text-[11px]";

  const statusLabel = isVerified ? "Verified" : "Unverified";

  return (
    <span
      role="status"
      aria-label={`${statusLabel}${
        showEnvironment && environment ? `, ${environment}` : ""
      }`}
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full font-semibold leading-none ${paddingClass} ${
        isVerified
          ? "border border-[var(--teal)]/20 bg-[var(--teal)]/10 text-[var(--teal)]"
          : "border border-[var(--gold)]/25 bg-[var(--gold)]/10 text-[var(--gold)]"
      }`}
    >
      {isVerified ? (
        <CheckCircle2 className={iconClass} />
      ) : (
        <ShieldAlert className={iconClass} />
      )}

      <span>
        {statusLabel}
        {showEnvironment && environment ? ` · ${environment}` : ""}
      </span>
    </span>
  );
}
