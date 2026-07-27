import type { NextConfig } from "next";

/**
 * Security headers applied to every route (unlike the proxy, whose matcher
 * only covers /dashboard and /api — landing and auth pages need coverage too).
 *
 * CSP note: we allow 'unsafe-inline' for scripts and styles because
 * Next.js emits inline hydration scripts and Tailwind ships styles via
 * <style> tags. A nonce-based CSP is possible but requires threading a
 * per-request nonce through every RSC render — deferred as tech-debt
 * (called out in the README). The current CSP still blocks: cross-origin
 * scripts, frame embedding, mixed content, and unexpected connect origins.
 */
const securityHeaders = [
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), interest-cohort=(), payment=()",
  },
  {
    key: "Strict-Transport-Security",
    // 2 years, applies to subdomains, eligible for the HSTS preload list
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // 'unsafe-eval' is only required by Next/Turbopack in development
      process.env.NODE_ENV === "production"
        ? "script-src 'self' 'unsafe-inline'"
        : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
