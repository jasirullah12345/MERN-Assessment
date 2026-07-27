import { NextResponse, type NextRequest } from "next/server";

// API paths that must remain accessible without a session.
const PUBLIC_API_PATHS = new Set<string>([
  "/api/auth/register",
  "/api/auth/login",
  "/api/auth/logout",
]);

const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME ?? "sid";

/**
 * Edge-level auth gate. Only checks cookie *presence* — the session's
 * actual validity is verified inside route handlers and RSC via
 * requireUser() (which reaches Postgres, not available at the edge).
 *
 * Security headers are set globally in next.config.ts, not here — the
 * matcher below only covers /dashboard and /api, and landing/auth pages
 * would otherwise ship without them.
 */
export function proxy(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  const isDashboard = pathname.startsWith("/dashboard");
  const isApi = pathname.startsWith("/api/");
  const isProtectedApi = isApi && !PUBLIC_API_PATHS.has(pathname);

  if (!isDashboard && !isProtectedApi) {
    return NextResponse.next();
  }

  const sid = req.cookies.get(SESSION_COOKIE)?.value;
  if (sid) {
    return NextResponse.next();
  }

  if (isDashboard) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.json(
    { error: { code: "UNAUTHORIZED", message: "Not authenticated" } },
    { status: 401 },
  );
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
