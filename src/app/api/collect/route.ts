import { NextResponse } from "next/server";
import { z } from "zod";
import { createSubmission, listSubmissions } from "@/lib/data/admin";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";
import type { SubmissionType } from "@/lib/types";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  model: z.string().trim().max(80).optional(),
  url: z.string().trim().url().max(400).optional(),
  price: z.number().positive().max(1_000_000).optional(),
  currency: z.enum(["BDT", "USD"]).optional(),
  category: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(2000).optional(),
  email: z.string().trim().email().max(160).optional(),
  type: z.enum(["sensor", "price", "category", "manufacturer", "board", "communication"]).default("sensor"),
});

/**
 * Public submission endpoint. Everything lands in `submissions` with status
 * "pending" — nothing is published automatically.
 */
export async function POST(request: Request) {
  const limited = rateLimit(`collect:${clientIp(request)}`, 6, 30 * 60_000);
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Try again later." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const data = parsed.data;
  const dedupeKey = `public:${data.type}:${(data.model ?? data.name).toLowerCase()}`;
  const existing = await listSubmissions("all", 1000);
  if (existing.some((submission) => submission.dedupeKey === dedupeKey && submission.status === "pending")) {
    return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
  }

  await createSubmission({
    sourceId: "public-form",
    sourceName: "Public submission",
    type: data.type as SubmissionType,
    dedupeKey,
    payload: { ...data },
    summary: `${data.type}: ${data.name}${data.model ? ` (${data.model})` : ""}${data.price ? ` @ ${data.price} ${data.currency ?? "BDT"}` : ""}`,
    status: "pending",
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
