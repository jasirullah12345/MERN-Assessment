import type { NextRequest } from "next/server";
import { createSession, setSessionCookie } from "@/server/auth/session";
import { created, fail } from "@/server/http/responses";
import { clientIp, rateLimit } from "@/server/http/rateLimit";
import { registerSchema } from "@/server/validation/auth";
import { registerWithReferral } from "@/server/referral/service";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    rateLimit(`register:${ip}`, { max: 5, windowMs: 60_000 });

    const body = await req.json().catch(() => ({}));
    const input = registerSchema.parse(body);

    const user = await registerWithReferral(input);

    const session = await createSession(user.id, {
      userAgent: req.headers.get("user-agent") ?? undefined,
      ip,
    });
    await setSessionCookie(session.id, session.expiresAt);

    return created({
      id: user.id,
      email: user.email,
      name: user.name,
      referralCode: user.referralCode,
      points: user.points,
    });
  } catch (err) {
    return fail(err);
  }
}
