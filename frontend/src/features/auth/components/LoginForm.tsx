"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema } from "../schemas";
import { ACCESS_TOKEN_KEY, loginRequest, storeAuthTokens } from "../api";

export { ACCESS_TOKEN_KEY };

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      storeAuthTokens(data);

      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      const safeTarget =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/";

      router.replace(safeTarget);
      router.refresh();
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    mutation.mutate(parsed.data);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {errorMsg && (
        <Alert variant="destructive" className="rounded-xl">
          <AlertDescription>{errorMsg}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.local"
          className="rounded-xl"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="login-password">Password</Label>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="rounded-xl"
        />
      </div>

      <Button
        type="submit"
        disabled={mutation.isPending}
        className="w-full rounded-full mt-2"
      >
        {mutation.isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
