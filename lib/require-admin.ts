import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, getSessionSecret, verifySession } from "./admin-session";

/**
 * Guard for API routes that must only be reachable by a logged-in admin.
 *
 * The `config.matcher` in middleware.ts deliberately skips /api, so route
 * handlers have to check the session themselves.
 *
 * Returns a 401 response to return early with, or null when the caller is
 * authorized.
 */
export async function requireAdmin(
  req: NextRequest,
): Promise<NextResponse | null> {
  const ok = await verifySession(
    req.cookies.get(ADMIN_COOKIE)?.value,
    getSessionSecret(),
  );
  return ok
    ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
