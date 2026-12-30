"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/app/providers";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="group relative inline-flex h-8 w-16 shrink-0 items-center rounded-full border border-border bg-secondary/80 p-1 transition-colors duration-300 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Subtle inactive background icons */}
      <Sun
        className={`ml-1 h-3 w-3 transition-opacity duration-300 ${
          isDark ? "opacity-45 text-muted-foreground" : "opacity-0"
        }`}
      />
      <Moon
        className={`ml-auto mr-1 h-3 w-3 transition-opacity duration-300 ${
          isDark ? "opacity-0" : "opacity-45 text-muted-foreground"
        }`}
      />

      {/* Sliding knob */}
      <span
        className={`pointer-events-none absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-card text-primary shadow-sm transition-transform duration-300 ease-out group-hover:scale-105 ${
          isDark ? "translate-x-8" : "translate-x-0"
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5 fill-primary/20" />
        ) : (
          <Sun className="h-3.5 w-3.5 fill-primary/20" />
        )}
      </span>
    </button>
  );
}
