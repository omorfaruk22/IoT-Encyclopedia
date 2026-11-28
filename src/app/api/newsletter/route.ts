import { NextResponse } from "next/server";
import { subscribeNewsletter } from "@/lib/data/admin";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const limited = rateLimit(`newsletter:${clientIp(request)}`, 5, 10 * 60_000);
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "Too many subscription attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }

  let body: { email?: unknown; source?: unknown; hp?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // honeypot field — bots fill every input
  if (typeof body.hp === "string" && body.hp.trim() !== "") {
    return NextResponse.json({ ok: true, created: true });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 160) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const source = typeof body.source === "string" ? body.source.slice(0, 60) : "website";
  const result = await subscribeNewsletter(email, source);
  return NextResponse.json({ ok: true, created: result.created }, { status: result.created ? 201 : 200 });
}
