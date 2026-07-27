import type { NextRequest } from "next/server";
import { prisma } from "@/server/db/prisma";
import { hashPassword } from "@/server/auth/password";
import { createSession, setSessionCookie } from "@/server/auth/session";
import { AppError } from "@/server/http/errors";
import { created, fail } from "@/server/http/responses";
import { clientIp, rateLimit } from "@/server/http/rateLimit";
import { registerSchema } from "@/server/validation/auth";
import { generateReferralCode } from "@/server/referral/code";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    rateLimit(`register:${ip}`, { max: 5, windowMs: 60_000 });

    const body = await req.json().catch(() => ({}));
    const input = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });
    if (existing) {
      throw new AppError(
        "EMAIL_TAKEN",
        "An account with this email already exists",
        409,
      );
    }

    const passwordHash = await hashPassword(input.password);

    // Phase 5 will replace this with registerWithReferral(input, ip, ua)
    // which additionally handles referral code lookup and awarding points
    // inside a single transaction.
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        name: input.name ?? null,
        referralCode: generateReferralCode(),
      },
    });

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
