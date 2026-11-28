import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth/session";
import { logActivity } from "@/lib/data/base";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getSession();
  await clearSessionCookie();
  if (session) {
    await logActivity({ actor: session.email, action: "logout", entity: "session" });
  }
  return NextResponse.json({ ok: true });
}
