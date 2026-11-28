import { cookies } from "next/headers";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { UserRole } from "@/lib/types";

export const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME || "iot_enc_session";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

const DEV_FALLBACK_SECRET = "iot-encyclopedia-development-only-secret-key-change-me";

function secret(): Uint8Array {
  const value = process.env.AUTH_SECRET?.trim();
  if (value && value.length >= 24) return new TextEncoder().encode(value);
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET is missing or too short. Set a 32+ character AUTH_SECRET before running in production.",
    );
  }
  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

export function sessionTtlSeconds(): number {
  const hours = Number(process.env.SESSION_TTL_HOURS ?? 12);
  return (Number.isFinite(hours) && hours > 0 ? hours : 12) * 3600;
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const ttl = sessionTtlSeconds();
  return new SignJWT({ email: user.email, name: user.name, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + ttl)
    .setIssuer("iot-encyclopedia")
    .setAudience("admin")
    .sign(secret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { issuer: "iot-encyclopedia", audience: "admin" });
    return payloadToUser(payload);
  } catch {
    return null;
  }
}

function payloadToUser(payload: JWTPayload): SessionUser | null {
  if (!payload.sub || typeof payload.email !== "string" || typeof payload.role !== "string") return null;
  const role = payload.role as UserRole;
  if (!["admin", "editor", "viewer"].includes(role)) return null;
  return {
    id: payload.sub,
    email: payload.email,
    name: typeof payload.name === "string" ? payload.name : payload.email,
    role,
  };
}

/** Reads and verifies the session cookie (server components + route handlers). */
export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function setSessionCookie(token: string, remember = false): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 30 : sessionTtlSeconds(),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export const ROLE_RANK: Record<UserRole, number> = { viewer: 1, editor: 2, admin: 3 };

export function hasRole(user: SessionUser | null, minimum: UserRole): boolean {
  if (!user) return false;
  return ROLE_RANK[user.role] >= ROLE_RANK[minimum];
}
