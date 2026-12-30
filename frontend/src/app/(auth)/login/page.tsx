import Link from "next/link";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { LoginForm } from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthShell
      mode="login"
      title="Sign in"
      subtitle="Step back into your space and check on your sites."
      footer={
        <>
          New here?{" "}
          <Link
            href="/register"
            className="underline underline-offset-4 text-foreground"
          >
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
