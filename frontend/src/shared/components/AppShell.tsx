"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  getWorkspaceStageMeta,
  isWorkspaceStageKey,
  PRIMARY_NAV,
  type WorkspaceStageKey,
} from "@/config/navigation";
import { logoutRequest } from "@/features/auth/api";
import { BrandBillboard } from "@/shared/components/BrandBillboard";
import {
  ContextTopbar,
  type TopbarMeta,
} from "@/shared/components/ContextTopbar";
import { SidebarFooter } from "@/shared/components/SidebarFooter";
import {
  WarBannerRail,
  WarBannerTail,
} from "@/shared/components/WarBannerRail";
import { useWorkspaceSession } from "@/shared/hooks/useWorkspaceSession";

const SIDEBAR_STORAGE_KEY = "redteam.sidebar.collapsed";

function getActiveWorkspaceId(pathname: string): string | null {
  const match = pathname.match(/^\/workspaces\/([^/]+)/);
  return match ? match[1] : null;
}

function getActiveStage(
  pathname: string,
  searchStage: string | null,
): WorkspaceStageKey {
  const seg = pathname.match(/^\/workspaces\/[^/]+\/([^/]+)/)?.[1];
  if (isWorkspaceStageKey(seg)) return seg;
  if (isWorkspaceStageKey(searchStage)) return searchStage;
  return "config";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "1") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  const activeWorkspaceId = useMemo(
    () => getActiveWorkspaceId(pathname),
    [pathname],
  );
  const activeStage = useMemo(
    () => getActiveStage(pathname, searchParams.get("stage")),
    [pathname, searchParams],
  );

  const { workspace } = useWorkspaceSession(activeWorkspaceId);

  async function handleLogout() {
    try {
      await logoutRequest();
    } finally {
      router.replace("/login");
    }
  }

  const topbarMeta = useMemo<TopbarMeta>(() => {
    if (pathname.startsWith("/settings")) {
      return {
        eyebrow: "Preferences",
        title: "Settings",
        detail: "Session, appearance, and global defaults",
      };
    }
    if (activeWorkspaceId) {
      const stageMeta = getWorkspaceStageMeta(activeStage);
      return {
        eyebrow: workspace?.name ?? "Workspace",
        eyebrowHref: "/workspaces",
        title: stageMeta.label,
        detail: workspace?.target?.base_url ?? "No target attached",
      };
    }
    return {
      eyebrow: "Assessment spaces",
      title: "Workspaces",
      detail: "One locked website per workspace",
    };
  }, [pathname, activeWorkspaceId, activeStage, workspace]);

  function renderRailContent(isCollapsed: boolean, isMobile = false) {
    return (
      <div
        className={`flex h-full min-h-0 flex-col justify-between pt-5 pb-3 ${
          isCollapsed ? "px-2" : "px-4"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-0.5">
          <BrandBillboard
            collapsed={isCollapsed}
            onToggleCollapse={isMobile ? undefined : toggleCollapse}
            onCloseMobile={isMobile ? () => setMobileOpen(false) : undefined}
          />

          <nav className="space-y-1.5 pb-5" aria-label="Primary">
            {PRIMARY_NAV.map(({ href, label, icon: Icon, exact }) => {
              const active = exact
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  title={isCollapsed ? label : undefined}
                  aria-label={isCollapsed ? label : undefined}
                  className={`flex min-h-12 items-center rounded-xl text-sm font-medium transition-colors ${
                    isCollapsed
                      ? "justify-center px-0 py-2.5"
                      : "gap-3 px-4 py-2.5"
                  } ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted/65 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!isCollapsed && <span>{label}</span>}
                </Link>
              );
            })}
          </nav>

          {activeWorkspaceId && (
            <WarBannerRail
              workspaceId={activeWorkspaceId}
              workspaceName={workspace?.name}
              activeStage={activeStage}
              collapsed={isCollapsed}
              onNavigate={() => setMobileOpen(false)}
            />
          )}
        </div>

        <SidebarFooter collapsed={isCollapsed} onLogout={handleLogout} />
      </div>
    );
  }

  const railSurfaceClass = activeWorkspaceId
    ? "war-banner-shell border-x"
    : "surface-glass border-r";

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-background/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={`relative z-10 flex h-dvh w-76 shrink-0 flex-col overflow-hidden ${railSurfaceClass}`}
          >
            <div className="min-h-0 flex-1">
              {renderRailContent(false, true)}
            </div>
            {activeWorkspaceId && <WarBannerTail />}
          </aside>
        </div>
      )}

      {/* Desktop pinned sidebar: never scrolls the page */}
      <aside
        className={`hidden h-dvh shrink-0 overflow-hidden transition-[width] duration-200 ease-out lg:flex lg:flex-col ${
          collapsed ? "w-[72px]" : "w-76"
        } ${railSurfaceClass}`}
      >
        <div className="min-h-0 flex-1">{renderRailContent(collapsed)}</div>
        {activeWorkspaceId && <WarBannerTail />}
      </aside>

      {/* Right column: fixed topbar + independently scrolling main content */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ContextTopbar
          meta={topbarMeta}
          workspace={workspace}
          showWorkspaceBadge={Boolean(activeWorkspaceId)}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
