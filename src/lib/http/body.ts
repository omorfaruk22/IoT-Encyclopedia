import type { z } from "zod";

/**
 * Small helpers for JSON request bodies.
 *
 * The admin router accepted anything that looked like an object, so a typo in a
 * field name (`featuerd`) or a JSON array silently did nothing. These helpers
 * turn those cases into a 4xx with a message the caller can act on.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number = 400,
    readonly code: string = "bad_request",
    readonly details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Keys the data layer manages itself; clients may echo them back untouched. */
const SYSTEM_KEYS = new Set(["_id", "id", "createdAt", "updatedAt", "createdBy", "version"]);

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const raw = await request.text();
  if (!raw.trim()) throw new ApiError("Request body is empty", 422, "empty_body");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError("Request body is not valid JSON", 400, "invalid_json");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ApiError("Request body must be a JSON object", 400, "invalid_body");
  }
  return parsed as Record<string, unknown>;
}

/**
 * Reject fields the resource's schema does not know about.
 *
 * Required fields are deliberately *not* enforced here: partial updates are
 * legal, and the data layer already merges with the stored record. The goal is
 * to catch typos and malformed payloads, not to duplicate the schemas.
 */
export function assertKnownKeys(
  body: Record<string, unknown>,
  schema: z.ZodObject<z.ZodRawShape>,
  resource: string,
): void {
  const allowed = new Set([...Object.keys(schema.shape), ...SYSTEM_KEYS]);
  const unknown = Object.keys(body).filter((key) => !allowed.has(key));
  if (unknown.length === 0) return;
  throw new ApiError(
    `Unknown field${unknown.length > 1 ? "s" : ""} for ${resource}: ${unknown.join(", ")}`,
    422,
    "unknown_field",
    { fields: unknown },
  );
}
