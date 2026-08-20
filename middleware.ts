import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  getSessionSecret,
  verifySession,
} from "./lib/admin-session";
import { i18n } from "./lib/i18n-config";

export const config = {
  matcher: [
    // Metadata routes (opengraph-image, twitter-image, icons, manifest) must be
    // listed here: they live outside /[lang], so a locale redirect 404s them and
    // link previews come back without an image.
    "/((?!_next|api|favicon\.ico|icon|apple-icon|opengraph-image|twitter-image|manifest\.webmanifest|robots\.txt|sitemap\.xml|videos|.*\.(?:png|jpg|webp|jpeg|svg|gif|ico|mp4|webm|ogg)).*)",
  ],
};

function getLocale(request: NextRequest): string {
  const acceptLanguage = request.headers.get("accept-language") ?? undefined;
  const headers = { "accept-language": acceptLanguage || "" };
  const languages = new Negotiator({ headers }).languages();

  return match(languages, i18n.locales, i18n.defaultLocale);
}

/** Sends the visitor to the admin login, preserving where they were headed. */
function toLogin(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const url = req.nextUrl.clone();
  url.pathname = "/admin/auth";
  const redirectPath = pathname.startsWith("/admin")
    ? "/admin"
    : pathname + search;
  url.search = `?redirect=${encodeURIComponent(redirectPath)}`;
  return NextResponse.redirect(url);
}

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const pathnameHasLocale = i18n.locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  if (
    !pathnameHasLocale &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/api")
  ) {
    const locale = getLocale(req);
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(url);
  }

  // Gate the admin pages. Admin *writes* are guarded independently in
  // /api/admin/mutate, since this matcher deliberately skips /api.
  if (pathname.includes("/admin") && !pathname.endsWith("/admin/auth")) {
    const authorized = await verifySession(
      req.cookies.get(ADMIN_COOKIE)?.value,
      getSessionSecret(),
    );
    if (!authorized) return toLogin(req);
  }

  return NextResponse.next();
}
