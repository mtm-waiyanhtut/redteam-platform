"use client";

import { useState } from "react";
import { Globe } from "lucide-react";

interface SiteFaviconProps {
  url: string;
  size?: number;
  className?: string;
}

function getFaviconUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    // Avoid sending localhost / loopback IPs to external favicon services
    const isLocal =
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "0.0.0.0" ||
      parsed.hostname.endsWith(".local");
    if (isLocal) {
      return `${parsed.origin}/favicon.ico`;
    }
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
      parsed.hostname,
    )}&sz=64`;
  } catch {
    return null;
  }
}

export function SiteFavicon({
  url,
  size = 20,
  className = "",
}: SiteFaviconProps) {
  const [failed, setFailed] = useState(false);
  const src = getFaviconUrl(url);

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background/80 text-[var(--teal)] ${className}`}
        style={{ width: size + 12, height: size + 12 }}
      >
        <Globe style={{ width: size - 2, height: size - 2 }} />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-background/90 ${className}`}
      style={{ width: size + 12, height: size + 12 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        onError={() => setFailed(true)}
        className="object-contain"
      />
    </div>
  );
}
