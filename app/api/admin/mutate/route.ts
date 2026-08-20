import { fetchMutation } from "convex/nextjs";
import { ConvexError } from "convex/values";
import { NextRequest, NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import {
  ADMIN_COOKIE,
  getSessionSecret,
  verifySession,
} from "@/lib/admin-session";

/**
 * Single entry point for every admin write.
 *
 * The browser never holds the Convex admin key: it posts `{ fn, args }` here,
 * this route proves the caller owns a valid admin_session cookie, and only then
 * forwards the call to Convex with ADMIN_API_KEY attached.
 */

/** Only these functions may be invoked. Anything else is rejected outright. */
const MUTATIONS = {
  createEvent: api.admin.createEvent,
  updateEvent: api.admin.updateEvent,
  deleteEvent: api.admin.deleteEvent,
  createNews: api.admin.createNews,
  updateNews: api.admin.updateNews,
  deleteNews: api.admin.deleteNews,
  addGalleryImage: api.admin.addGalleryImage,
  deleteGalleryImage: api.admin.deleteGalleryImage,
  upsertClubInfo: api.admin.upsertClubInfo,
  createResident: api.admin.createResident,
  updateResident: api.admin.updateResident,
  deleteResident: api.admin.deleteResident,
  createFaq: api.admin.createFaq,
  updateFaq: api.admin.updateFaq,
  deleteFaq: api.admin.deleteFaq,
} as const;

export type AdminMutations = typeof MUTATIONS;
export type AdminMutationName = keyof AdminMutations;

export async function POST(req: NextRequest) {
  const authorized = await verifySession(
    req.cookies.get(ADMIN_COOKIE)?.value,
    getSessionSecret(),
  );
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    return NextResponse.json(
      { error: "Server not configured: ADMIN_API_KEY is missing." },
      { status: 500 },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    fn?: string;
    args?: Record<string, unknown>;
  } | null;

  const fn = body?.fn;
  if (!fn || !Object.prototype.hasOwnProperty.call(MUTATIONS, fn)) {
    return NextResponse.json({ error: "Unknown function" }, { status: 400 });
  }

  const args = body?.args ?? {};
  if (typeof args !== "object" || Array.isArray(args)) {
    return NextResponse.json({ error: "Invalid args" }, { status: 400 });
  }

  try {
    const result = await fetchMutation(
      MUTATIONS[fn as AdminMutationName],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { ...args, adminKey } as any,
    );
    return NextResponse.json({ result });
  } catch (err) {
    if (err instanceof ConvexError) {
      const data = err.data;
      const message = typeof data === "string" ? data : "Request rejected";
      // A bad key here means the deployment and the app disagree, not a client error.
      const status = message === "Unauthorized" ? 500 : 400;
      return NextResponse.json({ error: message }, { status });
    }
    const message =
      err instanceof Error ? err.message : "Mutation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
