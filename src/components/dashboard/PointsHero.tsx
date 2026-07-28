"use client";

import { animate, useMotionValue, useTransform, motion } from "framer-motion";
import { useEffect } from "react";
import { TrendingUp } from "lucide-react";

export function PointsHero({
  points,
  referralCount,
  pointsPerReferral,
}: {
  points: number;
  referralCount: number;
  pointsPerReferral: number;
}) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));

  useEffect(() => {
    const controls = animate(mv, points, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
    });
    return controls.stop;
  }, [mv, points]);

  return (
    <section className="border-ink-200 to-brand-50 shadow-soft dark:border-ink-800 dark:from-ink-900 dark:via-ink-900 dark:to-brand-950/40 relative overflow-hidden rounded-3xl border bg-gradient-to-br from-white via-white p-8 md:p-10">
      <div
        aria-hidden
        className="bg-brand-200/50 dark:bg-brand-700/20 pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full blur-3xl"
      />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-brand-600 dark:text-brand-400 text-xs font-medium tracking-wide uppercase">
            Your total points
          </div>
          <motion.div className="font-display text-ink-900 dark:text-ink-50 mt-2 text-6xl leading-none font-medium tracking-tight tabular-nums md:text-7xl">
            {rounded}
          </motion.div>
          <p className="text-ink-500 dark:text-ink-400 mt-3 max-w-md text-sm">
            You earn {pointsPerReferral} points each time someone joins Loop
            using your referral link.
          </p>
        </div>

        <div className="border-ink-200 text-ink-700 dark:border-ink-800 dark:bg-ink-900/80 dark:text-ink-200 flex items-center gap-2 rounded-xl border bg-white/80 px-3 py-2 text-sm backdrop-blur">
          <TrendingUp className="h-4 w-4 text-emerald-500" />
          <span className="tabular-nums">
            {referralCount} {referralCount === 1 ? "referral" : "referrals"}
          </span>
        </div>
      </div>
    </section>
  );
}
