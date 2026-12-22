import { NextResponse, type NextRequest } from "next/server";

import { readSessionToken, SESSION_COOKIE } from "@/lib/admin/session-token";

/**
 * Fast first check for the admin area: no valid session cookie, no admin page.
 * It only reads the signed cookie. The real protection is requireAdmin(),
 * which every admin page and Server Action calls.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  const session =
    secret.length >= 32 ? readSessionToken(request.cookies.get(SESSION_COOKIE)?.value, secret) : null;
  const onLogin = pathname === "/admin/login";

  if (!session && !onLogin) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", `${pathname}${search}`.slice(0, 200));
    return NextResponse.redirect(url);
  }
  if (session && onLogin) return NextResponse.redirect(new URL("/admin", request.url));

  const response = NextResponse.next();
  // Admin pages are private: never cached by shared caches or indexed.
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
