"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchWithRefresh } from "@/features/auth/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function resolveEntryRoute() {
      try {
        const res = await fetchWithRefresh("/api/v1/auth/me", {
          method: "GET",
        });
        if (cancelled) return;
        router.replace(res.ok ? "/workspaces" : "/login");
      } catch {
        if (!cancelled) {
          router.replace("/login");
        }
      }
    }

    void resolveEntryRoute();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background text-muted-foreground text-xs">
      Redirecting...
    </div>
  );
}
