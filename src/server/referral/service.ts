import type { User } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { env } from "@/server/env";
import { hashPassword } from "@/server/auth/password";
import { AppError } from "@/server/http/errors";
import type { RegisterInput } from "@/server/validation/auth";
import { generateReferralCode } from "./code";

const MAX_CODE_ATTEMPTS = 5;

/**
 * Register a new user and, if a valid referralCode is provided, atomically
 * record the referral and award points to the referrer.
 *
 * Duplicate-reward safety:
 *   1. Referral.referredUserId has a UNIQUE constraint — the DB itself
 *      refuses to create a second referral row for the same referred user.
 *   2. The whole flow runs in one Prisma transaction, so if the referral
 *      insert fails the points increment rolls back.
 *   3. During registration the referred user is a brand-new row, so a
 *      duplicate is structurally impossible; the guard exists to protect
 *      any future flow that applies referral codes post-signup.
 *
 * Self-referral is impossible during registration (referrer must pre-exist)
 * but the id-compare stays as documented intent.
 */
export async function registerWithReferral(
  input: RegisterInput,
): Promise<User> {
  const passwordHash = await hashPassword(input.password);

  return prisma.$transaction(async (tx) => {
    let referrer: { id: string } | null = null;
    if (input.referralCode) {
      referrer = await tx.user.findUnique({
        where: { referralCode: input.referralCode },
        select: { id: true },
      });
      if (!referrer) {
        throw new AppError(
          "INVALID_REFERRAL_CODE",
          "The referral code you used is not valid",
          400,
        );
      }
    }

    const existing = await tx.user.findUnique({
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

    let newUser: User | null = null;
    for (let i = 0; i < MAX_CODE_ATTEMPTS; i++) {
      try {
        newUser = await tx.user.create({
          data: {
            email: input.email,
            passwordHash,
            name: input.name ?? null,
            referralCode: generateReferralCode(),
          },
        });
        break;
      } catch (err) {
        if (isUniqueViolation(err, "referralCode")) continue;
        throw err;
      }
    }
    if (!newUser) {
      throw new AppError(
        "INTERNAL",
        "Could not generate a unique referral code",
        500,
      );
    }

    if (referrer && referrer.id !== newUser.id) {
      await tx.referral.create({
        data: {
          referrerId: referrer.id,
          referredUserId: newUser.id,
          pointsAwarded: env.POINTS_PER_REFERRAL,
        },
      });
      await tx.user.update({
        where: { id: referrer.id },
        data: { points: { increment: env.POINTS_PER_REFERRAL } },
      });
    }

    return newUser;
  });
}

function isUniqueViolation(err: unknown, field: string): boolean {
  if (typeof err !== "object" || err === null) return false;
  const e = err as {
    code?: string;
    meta?: { target?: string[] | string };
  };
  if (e.code !== "P2002") return false;
  const target = e.meta?.target;
  if (Array.isArray(target)) return target.includes(field);
  return target === field;
}
