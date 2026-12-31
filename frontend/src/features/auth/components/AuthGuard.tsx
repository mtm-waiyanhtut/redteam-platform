"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { fetchWithRefresh } from "@/features/auth/api";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;

    const redirectToLogin = () => {
      if (!cancelled) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      }
    };

    async function verifySession() {
      try {
        const res = await fetchWithRefresh("/api/v1/auth/me", {
          method: "GET",
        });

        if (res.status === 401 || res.status === 403) {
          redirectToLogin();
        }
      } catch {
        redirectToLogin();
      }
    }

    void verifySession();
    return () => {
      cancelled = true;
    };
  }, [router, pathname]);

  return <>{children}</>;
}
