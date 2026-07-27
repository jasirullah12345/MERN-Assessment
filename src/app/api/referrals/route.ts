import { prisma } from "@/server/db/prisma";
import { requireUser } from "@/server/auth/guard";
import { ok, fail } from "@/server/http/responses";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { user } = await requireUser();

    const referrals = await prisma.referral.findMany({
      where: { referrerId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        referredUser: {
          select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
          },
        },
      },
    });

    return ok({
      totalPoints: user.points,
      totalReferrals: referrals.length,
      referrals: referrals.map((r) => ({
        id: r.id,
        pointsAwarded: r.pointsAwarded,
        createdAt: r.createdAt,
        user: r.referredUser,
      })),
    });
  } catch (err) {
    return fail(err);
  }
}
