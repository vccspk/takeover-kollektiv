import { customMutation } from "convex-helpers/server/customFunctions";
import { ConvexError, v } from "convex/values";
import { mutation } from "./_generated/server";

/**
 * Every write in this deployment is gated on a shared secret that only the
 * Next.js server knows (Convex env var ADMIN_API_KEY, set with
 * `npx convex env set ADMIN_API_KEY <value>`).
 *
 * The browser never sees it: the admin UI posts to /api/admin/mutate, that
 * route checks the HttpOnly admin_session cookie, and only then does the
 * server call Convex with the key attached.
 *
 * Reads stay public — events, news and gallery are public site content.
 */

/** Length-independent comparison, so a wrong key leaks nothing through timing. */
function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  // Fold both into fixed-width accumulators to avoid an early length exit.
  let diff = x.length ^ y.length;
  const len = Math.max(x.length, y.length);
  for (let i = 0; i < len; i++) {
    diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  }
  return diff === 0;
}

function assertAdmin(adminKey: string): void {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    throw new ConvexError(
      "Server misconfigured: ADMIN_API_KEY is not set on the Convex deployment.",
    );
  }
  if (!safeEqual(adminKey, expected)) {
    throw new ConvexError("Unauthorized");
  }
}

/**
 * Drop-in replacement for `mutation` that additionally requires a valid
 * `adminKey` argument. The key is consumed here and never reaches the
 * handler, so handler args and `ctx.db.insert(table, args)` stay unchanged.
 */
export const adminMutation = customMutation(mutation, {
  args: { adminKey: v.string() },
  input: async (_ctx, { adminKey }) => {
    assertAdmin(adminKey);
    return { ctx: {}, args: {} };
  },
});
