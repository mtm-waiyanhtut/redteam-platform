"use client";

import Link from "next/link";
import { WORKSPACE_STAGES, type WorkspaceStageKey } from "@/config/navigation";

interface Props {
  workspaceId: string;
  workspaceName?: string;
  activeStage: WorkspaceStageKey;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function WarBannerRail({
  workspaceId,
  workspaceName,
  activeStage,
  collapsed = false,
  onNavigate,
}: Props) {
  return (
    <div className="mt-5 flex flex-1 flex-col border-t border-[var(--banner-border)] pt-5">
      {!collapsed && (
        <p className="truncate px-2 pb-3 font-editorial text-base text-foreground">
          {workspaceName ?? "Workspace"}
        </p>
      )}

      <nav aria-label="Workspace actions" className="relative space-y-1.5">
        {WORKSPACE_STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isCurrent = activeStage === stage.key;
          const isLast = idx === WORKSPACE_STAGES.length - 1;

          return (
            <div key={stage.key} className="relative">
              {!isLast && !collapsed && (
                <span
                  aria-hidden="true"
                  className="war-banner-node-line absolute left-[22px] top-10 h-[calc(100%-16px)] w-px"
                />
              )}

              <Link
                href={`/workspaces/${workspaceId}/${stage.key}`}
                onClick={onNavigate}
                title={collapsed ? stage.label : undefined}
                aria-label={collapsed ? stage.label : undefined}
                aria-current={isCurrent ? "page" : undefined}
                className={`group relative flex min-h-12 items-center rounded-xl border text-sm transition-colors ${
                  collapsed
                    ? "justify-center px-0 py-2.5"
                    : "gap-3.5 px-3.5 py-2.5"
                } ${
                  isCurrent
                    ? "border-primary/45 bg-primary/15 font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                {!collapsed && (
                  <span
                    className={`relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      isCurrent
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-[var(--gold)] bg-background/80 text-[var(--gold)] group-hover:border-primary group-hover:text-primary"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />
                  </span>
                )}

                <Icon className="h-4 w-4 shrink-0 opacity-85" />
                {!collapsed && <span className="truncate">{stage.label}</span>}
              </Link>
            </div>
          );
        })}
      </nav>
    </div>
  );
}

export function WarBannerTail() {
  return (
    <div className="relative h-7 w-full shrink-0 overflow-hidden">
      <svg
        viewBox="0 0 304 28"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-full w-full"
      >
        {/* Cut out the V-notch from the bottom edge using the page background */}
        <polygon points="0,28 152,3 304,28" fill="var(--background)" />
        {/* Gold border along the forked pennant legs */}
        <polyline
          points="0,28 152,3 304,28"
          fill="none"
          stroke="var(--banner-tail-stroke)"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
