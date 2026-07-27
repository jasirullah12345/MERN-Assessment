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
    <section className="relative overflow-hidden rounded-3xl border border-ink-200 bg-gradient-to-br from-white via-white to-brand-50 p-8 shadow-soft md:p-10 dark:border-ink-800 dark:from-ink-900 dark:via-ink-900 dark:to-brand-950/40">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl dark:bg-brand-700/20"
      />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-medium tracking-wide text-brand-600 uppercase dark:text-brand-400">
            Your total points
          </div>
          <motion.div className="mt-2 font-display text-6xl leading-none font-medium tracking-tight text-ink-900 tabular-nums md:text-7xl dark:text-ink-50">
            {rounded}
          </motion.div>
          <p className="mt-3 max-w-md text-sm text-ink-500 dark:text-ink-400">
            You earn {pointsPerReferral} points each time someone joins Loop
            using your referral link.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white/80 px-3 py-2 text-sm text-ink-700 backdrop-blur dark:border-ink-800 dark:bg-ink-900/80 dark:text-ink-200">
          <TrendingUp className="h-4 w-4 text-emerald-500" />
          <span className="tabular-nums">
            {referralCount} {referralCount === 1 ? "referral" : "referrals"}
          </span>
        </div>
      </div>
    </section>
  );
}
