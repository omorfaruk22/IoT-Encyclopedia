import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { UserRole } from "@/lib/types";
import { getSession, hasRole, type SessionUser } from "./session";

export class UnauthorizedError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403 = 401,
  ) {
    super(message);
  }
}

/** Server-component guard: redirects unauthenticated users to the login page. */
export async function requirePageSession(minimumRole: UserRole = "viewer"): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!hasRole(session, minimumRole)) redirect("/admin/dashboard?error=forbidden");
  return session;
}

/** Route-handler guard: throws UnauthorizedError which `withAuth` converts to JSON. */
export async function requireApiSession(minimumRole: UserRole = "viewer"): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new UnauthorizedError("Authentication required", 401);
  if (!hasRole(session, minimumRole)) throw new UnauthorizedError("You do not have permission for this action", 403);
  return session;
}

type Handler<Ctx> = (session: SessionUser, request: Request, context: Ctx) => Promise<NextResponse>;

export function withAuth<Ctx>(minimumRole: UserRole, handler: Handler<Ctx>) {
  return async (request: Request, context: Ctx): Promise<NextResponse> => {
    try {
      const session = await requireApiSession(minimumRole);
      return await handler(session, request, context);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      console.error("[api] unhandled error", error);
      return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
    }
  };
}

export function jsonError(message: string, status = 400, details?: Record<string, string[]>) {
  return NextResponse.json({ error: message, details }, { status });
}
