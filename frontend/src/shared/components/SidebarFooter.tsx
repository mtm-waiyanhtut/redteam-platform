"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/shared/components/ThemeToggle";

interface Props {
  collapsed?: boolean;
  onLogout: () => void;
}

export function SidebarFooter({ collapsed = false, onLogout }: Props) {
  return (
    <div className="shrink-0 space-y-2 border-t border-[var(--banner-border)] pt-3">
      <div className="flex justify-center">
        <Button
          type="button"
          variant="ghost"
          onClick={onLogout}
          title={collapsed ? "Sign out" : undefined}
          aria-label={collapsed ? "Sign out" : undefined}
          className={`min-h-11 justify-center rounded-xl text-muted-foreground hover:text-destructive ${
            collapsed ? "w-11 px-0" : "w-full gap-2"
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </Button>
      </div>
    </div>
  );
}
