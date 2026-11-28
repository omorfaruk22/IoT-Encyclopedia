"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui/primitives";

const TOPICS = ["Correction", "Missing component", "Price update", "Partnership", "Other"];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not send your message");
      setStatus("sent");
      setMessage("");
    } catch (submitError) {
      setStatus("idle");
      setError((submitError as Error).message);
    }
  }

  if (status === "sent") {
    return (
      <Alert tone="success" title="Message received">
        <span className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          Thanks — your message is queued for the editors. If it contains a correction, please include the source URL
          next time so we can verify faster.
        </span>
      </Alert>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error ? <Alert tone="danger" title="Message not sent">{error}</Alert> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="name" required>
          <Input id="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Email" htmlFor="email" required>
          <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={160} autoComplete="email" />
        </Field>
      </div>
      <Field label="Topic" htmlFor="topic">
        <select
          id="topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
        >
          {TOPICS.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </Field>
      <Field label="Message" htmlFor="message" required hint="20 characters minimum. Include part numbers or URLs where relevant.">
        <Textarea
          id="message"
          rows={6}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          minLength={20}
          maxLength={4000}
        />
      </Field>
      <Button type="submit" loading={status === "sending"} disabled={message.trim().length < 20}>
        <Send className="h-4 w-4" /> Send message
      </Button>
    </form>
  );
}
