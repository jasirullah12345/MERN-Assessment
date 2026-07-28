import { AppError } from "./errors";

type Bucket = { tokens: number; lastRefill: number };
const buckets = new Map<string, Bucket>();

export type RateLimitOpts = {
  /** Max tokens (allowed requests) in the window */
  max: number;
  /** Window size in milliseconds */
  windowMs: number;
};

/**
 * In-memory token bucket. Sufficient for local dev and single-instance deploys.
 * For horizontal scale, swap for Upstash/Redis (documented in README).
 */
export function rateLimit(key: string, opts: RateLimitOpts): void {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { tokens: opts.max, lastRefill: now };
  const elapsed = now - bucket.lastRefill;
  const refill = (elapsed / opts.windowMs) * opts.max;
  bucket.tokens = Math.min(opts.max, bucket.tokens + refill);
  bucket.lastRefill = now;

  if (bucket.tokens < 1) {
    buckets.set(key, bucket);
    throw new AppError(
      "RATE_LIMITED",
      "Too many requests. Try again soon.",
      429,
    );
  }

  bucket.tokens -= 1;
  buckets.set(key, bucket);
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}
