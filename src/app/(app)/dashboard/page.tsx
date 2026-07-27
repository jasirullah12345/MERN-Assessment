import type { Metadata } from "next";
import { prisma } from "@/server/db/prisma";
import { requireUser } from "@/server/auth/guard";
import { env } from "@/server/env";
import { buildReferralLink } from "@/lib/url";
import { PointsHero } from "@/components/dashboard/PointsHero";
import { ReferralLinkCard } from "@/components/dashboard/ReferralLinkCard";
import {
  ReferralList,
  type ReferralItem,
} from "@/components/dashboard/ReferralList";

export const metadata: Metadata = {
  title: "Dashboard",
};

// Always render fresh (points + list can change on every sign-up).
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user } = await requireUser();

  const referrals = await prisma.referral.findMany({
    where: { referrerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      referredUser: {
        select: { id: true, email: true, name: true, createdAt: true },
      },
    },
  });

  const items: ReferralItem[] = referrals.map((r) => ({
    id: r.id,
    pointsAwarded: r.pointsAwarded,
    createdAt: r.createdAt.toISOString(),
    user: {
      id: r.referredUser.id,
      email: r.referredUser.email,
      name: r.referredUser.name,
      createdAt: r.referredUser.createdAt.toISOString(),
    },
  }));

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8 md:py-12">
      <div className="flex flex-col gap-1">
        <div className="text-sm text-ink-500 dark:text-ink-400">
          Welcome back,{" "}
          <span className="font-medium text-ink-800 dark:text-ink-100">
            {user.name ?? user.email}
          </span>
        </div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-ink-900 md:text-4xl dark:text-ink-50">
          Your Loop
        </h1>
      </div>

      <PointsHero
        points={user.points}
        referralCount={items.length}
        pointsPerReferral={env.POINTS_PER_REFERRAL}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr]">
        <ReferralList items={items} />
        <ReferralLinkCard
          referralLink={buildReferralLink(user.referralCode)}
          referralCode={user.referralCode}
        />
      </div>
    </div>
  );
}
