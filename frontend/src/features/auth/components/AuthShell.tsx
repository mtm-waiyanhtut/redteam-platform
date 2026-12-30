"use client";

import React from "react";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import { SakuraBackdrop } from "./SakuraBackdrop";
import { BrandMark } from "../../../shared/components/BrandMark";

export function AuthShell({
  mode,
  title,
  subtitle,
  children,
  footer,
}: {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background text-foreground">
      <SakuraBackdrop />

      <div className="relative z-10 grid h-full w-full grid-cols-1 lg:grid-cols-12">
        {/* Left editorial typography column */}
        <section className="relative hidden lg:flex lg:col-span-7 flex-col px-12 xl:px-20">
          {/* Soft readability wash behind copy */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/80 via-background/55 to-transparent"
          />

          <header className="relative z-10 flex h-20 items-center">
            <BrandMark />
          </header>

          <div className="relative z-10 my-auto max-w-xl space-y-6 pb-8">
            <p className="text-xs uppercase tracking-[0.26em] text-primary">
              {mode === "login" ? "Welcome back" : "Get started"}
            </p>
            <h1 className="font-editorial text-5xl xl:text-[3.9rem] leading-[1.12] tracking-tight">
              Keep every website{" "}
              <span className="font-brush font-normal text-primary">safe</span>{" "}
              and simple to check.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              One calm place to look after your sites, spot weak points early,
              and read clear answers in plain language.
            </p>
          </div>
        </section>

        {/* Right full-height glass panel with one gentle curve */}
        <section
          className="relative flex h-full w-full flex-col px-8 sm:px-14 lg:col-span-5 backdrop-blur-2xl"
          style={{
            backgroundColor: "var(--glass-bg)",
          }}
        >
          <svg
            viewBox="0 0 64 900"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-[62px] hidden h-full w-[64px] lg:block"
          >
            <path
              d="M64 0 L64 900 L18 900 C-8 600, -8 300, 18 0 Z"
              fill="var(--glass-bg)"
            />
            <path
              d="M18 0 C-8 300, -8 600, 18 900"
              fill="none"
              stroke="var(--glass-border)"
              strokeWidth="1.25"
            />
          </svg>

          <header className="flex h-20 items-center justify-between">
            <div className="lg:hidden">
              <BrandMark compact />
            </div>
            <div className="ml-auto flex items-center">
              <ThemeToggle />
            </div>
          </header>

          <div className="my-auto mx-auto w-full max-w-sm space-y-8 pb-4">
            <div className="space-y-2">
              <h2 className="font-editorial text-3xl tracking-tight">
                {title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            </div>

            {children}

            <div className="text-center text-xs text-muted-foreground">
              {footer}
            </div>
          </div>

          <footer className="pb-6 text-center text-[11px] tracking-wide text-muted-foreground">
            © 2026 MetaTeam Myanmar
          </footer>
        </section>
      </div>
    </div>
  );
}
