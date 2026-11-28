"use client";

import { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";

export function NewsletterForm({ source = "footer" }: { source?: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = (await response.json()) as { error?: string; created?: boolean };
      if (!response.ok) throw new Error(data.error ?? "Subscription failed");
      setStatus("success");
      setMessage(data.created === false ? "You are already subscribed — thank you!" : "Subscribed. Watch your inbox.");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage((error as Error).message);
    }
  }

  if (status === "success") {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
        <CheckCircle2 className="h-4 w-4" />
        {message}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <Input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="pl-9"
            aria-label="Email address"
          />
        </div>
        <Button type="submit" loading={status === "loading"}>
          Subscribe
        </Button>
      </div>
      {status === "error" ? <p className="text-xs font-medium text-danger-500">{message}</p> : null}
    </form>
  );
}
