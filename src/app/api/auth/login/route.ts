import type { NextRequest } from "next/server";
import { prisma } from "@/server/db/prisma";
import {
  getDummyHash,
  verifyPassword,
} from "@/server/auth/password";
import { createSession, setSessionCookie } from "@/server/auth/session";
import { AppError } from "@/server/http/errors";
import { ok, fail } from "@/server/http/responses";
import { clientIp, rateLimit } from "@/server/http/rateLimit";
import { loginSchema } from "@/server/validation/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    rateLimit(`login:${ip}`, { max: 10, windowMs: 60_000 });

    const body = await req.json().catch(() => ({}));
    const input = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    // Constant-time behavior: verify against a dummy hash when the user
    // does not exist, so response times cannot be used to enumerate emails.
    const hashToCheck = user?.passwordHash ?? (await getDummyHash());
    const passwordOk = await verifyPassword(hashToCheck, input.password);

    if (!user || !passwordOk) {
      throw new AppError(
        "INVALID_CREDENTIALS",
        "Invalid email or password",
        401,
      );
    }

    const session = await createSession(user.id, {
      userAgent: req.headers.get("user-agent") ?? undefined,
      ip,
    });
    await setSessionCookie(session.id, session.expiresAt);

    return ok({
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
