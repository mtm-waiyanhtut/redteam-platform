"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  clearAuthTokens,
  fetchWithRefresh,
  getStoredAccessToken,
  getStoredRefreshToken,
  refreshOnce,
  storeAuthTokens,
} from "@/features/auth/api";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;

    const redirectToLogin = () => {
      clearAuthTokens();
      if (!cancelled) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      }
    };

    async function verifySession() {
      let token = getStoredAccessToken();

      if (!token) {
        try {
          const rotated = await refreshOnce(getStoredRefreshToken());
          token = rotated.access_token;
        } catch {
          redirectToLogin();
          return;
        }
      }

      try {
        const res = await fetchWithRefresh(
          "/api/v1/auth/me",
          token,
          { method: "GET" },
          (rotated) => {
            storeAuthTokens(rotated);
          },
        );

        if (res.status === 401 || res.status === 403) {
          redirectToLogin();
        }
      } catch {
        if (!getStoredAccessToken()) {
          redirectToLogin();
        }
      }
    }

    void verifySession();
    return () => {
      cancelled = true;
    };
  }, [router, pathname]);

  return <>{children}</>;
}
