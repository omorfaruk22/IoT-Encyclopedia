import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError } from "./body";
import { jsonError } from "@/lib/auth/guard";

/**
 * One place to turn thrown errors into the JSON envelope the rest of the API
 * uses: `{ error, code, details? }`.
 */
export function handleApiError(error: unknown, fallback: string): NextResponse {
  if (error instanceof ApiError) {
    return jsonError(error.message, error.status, error.details, error.code);
  }
  if (error instanceof z.ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const path = issue.path.join(".") || "body";
      details[path] = [...(details[path] ?? []), issue.message];
    }
    return jsonError("Request failed validation", 422, details, "validation_failed");
  }
  console.error("[api]", fallback, error);
  return jsonError(fallback, 500, undefined, "server_error");
}
