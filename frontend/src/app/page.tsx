"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getStoredAccessToken } from "@/features/auth/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    const token = getStoredAccessToken();

    if (!cancelled) {
      router.replace(token ? "/workspaces" : "/login");
    }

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
