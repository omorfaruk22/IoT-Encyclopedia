"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { Alert, Button, Checkbox, Field, Input } from "@/components/ui/primitives";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Sign-in failed");
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (loginError) {
      setError((loginError as Error).message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error ? <Alert tone="danger" title="Sign-in failed">{error}</Alert> : null}
      <Field label="Email" htmlFor="email" required>
        <Input
          id="email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@iotencyclopedia.dev"
        />
      </Field>
      <Field label="Password" htmlFor="password" required>
        <Input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
        />
      </Field>
      <label className="flex items-center gap-2 text-[12px] ink-muted">
        <Checkbox checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        Keep me signed in for 30 days
      </label>
      <Button type="submit" loading={loading} className="w-full">
        <LogIn className="h-4 w-4" /> Sign in
      </Button>
    </form>
  );
}
