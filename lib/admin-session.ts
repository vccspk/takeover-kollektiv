/**
 * Admin session helpers.
 *
 * The session is a signed, self-contained token: `<url-encoded payload>.<hmac hex>`.
 * It is issued by /api/admin/login into an HttpOnly cookie and verified by both
 * the Edge middleware (page access) and the server-side mutation proxy (writes).
 *
 * Only Web Crypto is used so this module runs on the Edge runtime unchanged.
 */

export const ADMIN_COOKIE = "admin_session";

/** 12 hours, in milliseconds. */
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

type SessionPayload = { exp: number };

export function getSessionSecret(): string | null {
  return process.env.ADMIN_SESSION_SECRET || null;
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Compares two strings without early-exiting on the first differing byte.
 * Both sides are hashed first so that a length difference does not leak
 * through the comparison's timing either.
 */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}

/** Issues a token that expires `SESSION_TTL_MS` from now. */
export async function signSession(secret: string): Promise<string> {
  const payload: SessionPayload = { exp: Date.now() + SESSION_TTL_MS };
  const encoded = encodeURIComponent(JSON.stringify(payload));
  return `${encoded}.${await hmacHex(secret, encoded)}`;
}

/** Returns true only for a well-formed, correctly signed, unexpired token. */
export async function verifySession(
  token: string | undefined,
  secret: string | null,
): Promise<boolean> {
  if (!token || !secret) return false;

  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;

  const encoded = token.slice(0, dot);
  const signature = token.slice(dot + 1);

  if (!(await safeEqual(signature, await hmacHex(secret, encoded)))) {
    return false;
  }

  let payload: SessionPayload;
  try {
    payload = JSON.parse(decodeURIComponent(encoded));
  } catch {
    return false;
  }
  return typeof payload?.exp === "number" && Date.now() < payload.exp;
}

/** Cookie options shared by the login and logout routes. */
export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
