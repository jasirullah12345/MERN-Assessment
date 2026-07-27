import { NextResponse, type NextRequest } from "next/server";

// API paths that must remain accessible without a session.
const PUBLIC_API_PATHS = new Set<string>([
  "/api/auth/register",
  "/api/auth/login",
  "/api/auth/logout",
]);

const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME ?? "sid";

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  );
  return res;
}

export function middleware(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  const isDashboard = pathname.startsWith("/dashboard");
  const isApi = pathname.startsWith("/api/");
  const isProtectedApi = isApi && !PUBLIC_API_PATHS.has(pathname);

  if (isDashboard || isProtectedApi) {
    const sid = req.cookies.get(SESSION_COOKIE)?.value;
    if (!sid) {
      if (isDashboard) {
        const url = req.nextUrl.clone();
        url.pathname = "/login";
        url.searchParams.set("next", pathname);
        return applySecurityHeaders(NextResponse.redirect(url));
      }
      return applySecurityHeaders(
        NextResponse.json(
          {
            error: { code: "UNAUTHORIZED", message: "Not authenticated" },
          },
          { status: 401 },
        ),
      );
    }
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
