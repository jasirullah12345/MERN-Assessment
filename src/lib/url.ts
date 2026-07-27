const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
  "http://localhost:3000";

export function buildReferralLink(code: string): string {
  return `${APP_URL}/register?ref=${encodeURIComponent(code)}`;
}
