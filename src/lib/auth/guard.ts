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
        return jsonError(error.message, error.status);
      }
      console.error("[api] unhandled error", error);
      return jsonError("Unexpected server error", 500);
    }
  };
}

/** Stable, machine-readable codes so clients never have to match English text. */
const STATUS_CODES: Record<number, string> = {
  400: "bad_request",
  401: "unauthorized",
  403: "forbidden",
  404: "not_found",
  405: "method_not_allowed",
  409: "conflict",
  413: "payload_too_large",
  422: "validation_failed",
  429: "rate_limited",
  500: "server_error",
  503: "service_unavailable",
};

export function jsonError(
  message: string,
  status = 400,
  details?: Record<string, string[]>,
  code?: string,
) {
  return NextResponse.json({ error: message, code: code ?? STATUS_CODES[status] ?? "error", details }, { status });
}
