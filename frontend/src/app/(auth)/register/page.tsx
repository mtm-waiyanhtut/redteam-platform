import Link from "next/link";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthShell
      mode="register"
      title="Create account"
      subtitle="Make a free account to get started in seconds."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="underline underline-offset-4 text-foreground"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
