import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation/schemas";
import { findUserByEmail, touchLogin } from "@/lib/data/admin";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/auth/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`login:${ip}`, 8, 10 * 60_000);
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the form", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { email, password, remember } = parsed.data;
  const user = await findUserByEmail(email);

  // constant-ish response regardless of which half was wrong
  const valid = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !valid) {
    return NextResponse.json({ error: "Email or password is incorrect" }, { status: 401 });
  }
  if (!user.active) {
    return NextResponse.json({ error: "This account has been deactivated" }, { status: 403 });
  }

  const token = await createSessionToken({
    id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  await setSessionCookie(token, Boolean(remember));
  await touchLogin(user._id);
  resetRateLimit(`login:${ip}`);

  return NextResponse.json({
    ok: true,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
}
