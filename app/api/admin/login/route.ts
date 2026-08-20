import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  SESSION_TTL_MS,
  getSessionSecret,
  safeEqual,
  sessionCookieOptions,
  signSession,
} from "@/lib/admin-session";

/**
 * Exchanges the admin password for a signed session cookie.
 *
 * Attempts are throttled per client IP. The counter lives in module memory, so
 * on a serverless host it is per-instance rather than global — enough to blunt
 * a naive brute force, not a substitute for a strong ADMIN_PASSWORD.
 */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;

const attempts = new Map<string, number[]>();

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Returns the number of attempts remaining, or 0 when the caller is locked out. */
function takeAttempt(ip: string): number {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_ATTEMPTS) {
    attempts.set(ip, recent);
    return 0;
  }

  recent.push(now);
  attempts.set(ip, recent);

  // Opportunistic cleanup so the map cannot grow without bound.
  if (attempts.size > 1000) {
    for (const [key, times] of attempts) {
      if (times.every((t) => now - t >= WINDOW_MS)) attempts.delete(key);
    }
  }

  return MAX_ATTEMPTS - recent.length;
}

export async function POST(req: NextRequest) {
  const { password } = (await req.json().catch(() => ({}))) as {
    password?: string;
  };
  if (!password) {
    return NextResponse.json({ error: "Missing password" }, { status: 400 });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = getSessionSecret();
  if (!adminPassword || !sessionSecret) {
    return NextResponse.json(
      { error: "Server not configured" },
      { status: 500 },
    );
  }

  if (takeAttempt(clientIp(req)) === 0) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 },
    );
  }

  if (!(await safeEqual(password, adminPassword))) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(
    ADMIN_COOKIE,
    await signSession(sessionSecret),
    sessionCookieOptions(SESSION_TTL_MS / 1000),
  );
  return res;
}
