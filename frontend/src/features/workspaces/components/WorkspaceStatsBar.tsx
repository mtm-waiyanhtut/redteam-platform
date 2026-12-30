"use client";

import type { CSSProperties } from "react";

export type StatusFilter = "all" | "active" | "verified" | "archived";

interface WorkspaceStatsBarProps {
  total: number;
  active: number;
  verified: number;
  archived: number;
  attached: number;
  activeFilter: StatusFilter;
  onSelectFilter: (filter: StatusFilter) => void;
}

const ASH_PARTICLES: Array<{
  left: string;
  top: string;
  size: number;
  x: string;
  y: string;
  dur: string;
  delay: string;
}> = [
  {
    left: "25%",
    top: "65%",
    size: 3,
    x: "10px",
    y: "-24px",
    dur: "1.9s",
    delay: "0s",
  },
  {
    left: "55%",
    top: "55%",
    size: 2,
    x: "16px",
    y: "-28px",
    dur: "2.2s",
    delay: "0.4s",
  },
  {
    left: "75%",
    top: "70%",
    size: 3,
    x: "8px",
    y: "-22px",
    dur: "1.7s",
    delay: "0.9s",
  },
  {
    left: "40%",
    top: "45%",
    size: 2,
    x: "18px",
    y: "-30px",
    dur: "2.4s",
    delay: "1.3s",
  },
  {
    left: "65%",
    top: "40%",
    size: 2,
    x: "12px",
    y: "-20px",
    dur: "2.0s",
    delay: "0.7s",
  },
];

export function WorkspaceStatsBar({
  total,
  active,
  verified,
  archived,
  attached,
  activeFilter,
  onSelectFilter,
}: WorkspaceStatsBarProps) {
  const coveragePct = active > 0 ? Math.round((verified / active) * 100) : 0;
  const unverifiedActive = Math.max(active - verified, 0);

  const segments: Array<{
    key: StatusFilter;
    label: string;
    kanji: string;
    value: number;
    hint: string;
    accent: string;
    emberColor: string;
  }> = [
    {
      key: "all",
      label: "All",
      kanji: "全",
      value: total,
      hint: `${attached}/${total} linked`,
      accent: "text-foreground",
      emberColor: "var(--primary)",
    },
    {
      key: "active",
      label: "Active",
      kanji: "活",
      value: active,
      hint: `${unverifiedActive} unverified`,
      accent: "text-[var(--gold)]",
      emberColor: "var(--gold)",
    },
    {
      key: "verified",
      label: "Verified",
      kanji: "証",
      value: verified,
      hint: `${coveragePct}% coverage`,
      accent: "text-[var(--teal)]",
      emberColor: "var(--teal)",
    },
    {
      key: "archived",
      label: "Archived",
      kanji: "蔵",
      value: archived,
      hint: archived === 1 ? "1 stored" : `${archived} stored`,
      accent: "text-muted-foreground",
      emberColor: "var(--primary)",
    },
  ];

  return (
    <div
      className="relative overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: "var(--glass-bg)",
        borderColor: "var(--glass-border)",
      }}
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-border/50 sm:grid-cols-4 sm:divide-y-0">
        {segments.map((seg) => {
          const isSelected = activeFilter === seg.key;
          return (
            <button
              key={seg.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectFilter(seg.key)}
              className={`group relative flex cursor-pointer items-center justify-between px-4 py-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 active:scale-[0.99] ${
                isSelected ? "bg-primary/8" : "hover:bg-foreground/[0.045]"
              }`}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2.5 left-0 w-[2.5px] rounded-r bg-primary"
                />
              )}

              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground transition-colors group-hover:text-foreground">
                    {seg.label}
                  </span>
                </div>
                <p
                  className={`font-editorial text-2xl leading-none ${seg.accent}`}
                >
                  {seg.value}
                </p>
                <p className="text-[11px] text-muted-foreground/85">
                  {seg.hint}
                </p>
              </div>

              <div className="relative flex h-9 w-9 items-center justify-center">
                <span
                  aria-hidden="true"
                  className={`select-none font-editorial transition-all duration-200 ${
                    isSelected
                      ? "scale-110 text-[1.75rem] opacity-95"
                      : "text-2xl text-foreground/15 group-hover:text-foreground/30"
                  }`}
                  style={{
                    color: isSelected ? seg.emberColor : undefined,
                    textShadow: isSelected
                      ? `0 0 10px color-mix(in srgb, ${seg.emberColor} 55%, transparent)`
                      : undefined,
                  }}
                >
                  {seg.kanji}
                </span>

                {isSelected &&
                  ASH_PARTICLES.map((p, idx) => (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className="souls-ash-particle"
                      style={
                        {
                          left: p.left,
                          top: p.top,
                          width: `${p.size}px`,
                          height: `${p.size}px`,
                          backgroundColor: seg.emberColor,
                          "--ash-x": p.x,
                          "--ash-y": p.y,
                          "--ash-dur": p.dur,
                          "--ash-delay": p.delay,
                        } as CSSProperties
                      }
                    />
                  ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
