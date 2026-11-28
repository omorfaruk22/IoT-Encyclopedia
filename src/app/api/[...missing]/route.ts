import { NextResponse } from "next/server";
import { jsonError } from "@/lib/auth/guard";

/**
 * Catch-all for `/api/*` paths that no route handles.
 *
 * Without this, Next.js answers with the HTML 404 page, which breaks clients
 * that always parse JSON (`JSON.parse` throws on `<!DOCTYPE html>`).
 */
export const dynamic = "force-dynamic";

function notFound(request: Request) {
  const { pathname } = new URL(request.url);
  const response = jsonError(`No API route for ${pathname}`, 404);
  return new NextResponse(response.body, { status: 404, headers: response.headers });
}

export const GET = notFound;
export const POST = notFound;
export const PATCH = notFound;
export const PUT = notFound;
export const DELETE = notFound;
export const HEAD = notFound;
export const OPTIONS = notFound;
