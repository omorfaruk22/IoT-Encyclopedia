import { NextResponse } from "next/server";
import { createContactMessage } from "@/lib/data/admin";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const limited = rateLimit(`contact:${clientIp(request)}`, 4, 15 * 60_000);
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "Too many messages from this address. Try again later." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 60) : "General";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const errors: Record<string, string[]> = {};
  if (name.length < 2) errors.name = ["Tell us your name"];
  if (!EMAIL.test(email)) errors.email = ["Enter a valid email address"];
  if (message.length < 20) errors.message = ["Message must be at least 20 characters"];

  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please check the highlighted fields", details: errors }, { status: 400 });
  }

  await createContactMessage({ name, email, subject: topic, message });
  return NextResponse.json({ ok: true }, { status: 201 });
}
