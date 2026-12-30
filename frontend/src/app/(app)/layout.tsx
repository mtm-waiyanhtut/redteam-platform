import { Suspense } from "react";
import { AuthGuard } from "@/features/auth/components/AuthGuard";
import { AppShell } from "@/shared/components/AppShell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthGuard>
        <AppShell>{children}</AppShell>
      </AuthGuard>
    </Suspense>
  );
}
