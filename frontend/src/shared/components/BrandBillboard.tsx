"use client";

import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { BrandMark } from "@/shared/components/BrandMark";

interface Props {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onCloseMobile?: () => void;
}

export function BrandBillboard({
  collapsed = false,
  onToggleCollapse,
  onCloseMobile,
}: Props) {
  return (
    <div
      className={`flex items-center pb-5 ${
        collapsed
          ? "flex-col justify-center gap-3 px-0"
          : "justify-between px-2"
      }`}
    >
      <div className="transition-transform hover:scale-[1.02]">
        <BrandMark iconOnly={collapsed} />
      </div>

      {onToggleCollapse && (
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground lg:inline-flex"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      )}

      {onCloseMobile && (
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-full p-2 text-muted-foreground hover:bg-muted/60 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
