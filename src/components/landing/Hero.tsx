"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Ambient gradient blob */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-brand-400/25 blur-3xl dark:bg-brand-500/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-40 -right-20 h-[300px] w-[300px] rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-800/20"
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-16 px-6 pt-16 pb-24 md:grid-cols-[1.1fr_1fr] md:pt-24 md:pb-32">
        {/* Left — copy */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white/70 px-3 py-1 text-xs font-medium text-ink-700 backdrop-blur dark:border-ink-800 dark:bg-ink-900/60 dark:text-ink-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
            Every referral earns points, instantly.
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: "easeOut" }}
            className="mt-5 font-display text-5xl leading-[1.05] font-medium tracking-tight text-ink-900 md:text-6xl dark:text-ink-50"
          >
            Grow your circle,
            <br />
            <span className="bg-gradient-to-br from-brand-600 to-brand-400 bg-clip-text text-transparent">
              earn as you go.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-5 max-w-md text-lg leading-relaxed text-ink-600 dark:text-ink-300"
          >
            Loop is a referral platform built for people, not just links. Sign
            up, share your unique link, and rack up points every time someone
            joins through you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/register"
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-ink-900 px-6 text-base font-medium text-white shadow-lifted transition-all hover:bg-ink-800 dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
            >
              Create your account
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center gap-2 rounded-lg border border-ink-200 bg-white px-6 text-base font-medium text-ink-800 shadow-soft transition-all hover:border-ink-300 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-100 dark:hover:bg-ink-800"
            >
              Sign in
            </Link>
          </motion.div>
        </div>

        {/* Right — visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          className="relative hidden md:block"
        >
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto flex h-[420px] w-full max-w-md items-center justify-center">
      {/* Grid backdrop */}
      <div className="absolute inset-0 rounded-3xl border border-ink-200 bg-gradient-to-br from-white to-ink-50 shadow-lifted dark:border-ink-800 dark:from-ink-900 dark:to-ink-950" />

      {/* Orbit rings */}
      <motion.div
        aria-hidden
        className="absolute h-80 w-80 rounded-full border border-brand-500/40"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-brand-500 shadow-[0_0_20px_rgba(139,92,246,0.7)]" />
      </motion.div>
      <motion.div
        aria-hidden
        className="absolute h-56 w-56 rounded-full border border-brand-400/50"
        animate={{ rotate: -360 }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-brand-400 shadow-[0_0_16px_rgba(167,139,250,0.7)]" />
      </motion.div>

      {/* Center card */}
      <div className="relative z-10 flex flex-col items-center gap-3 rounded-2xl border border-ink-200 bg-white/95 px-8 py-6 shadow-lifted backdrop-blur dark:border-ink-800 dark:bg-ink-900/95">
        <div className="text-xs font-medium tracking-wide text-ink-500 uppercase dark:text-ink-400">
          Your total points
        </div>
        <div className="font-display text-6xl leading-none font-medium tracking-tight text-ink-900 tabular-nums dark:text-ink-50">
          240
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
          +10 from Alex, just now
        </div>
      </div>
    </div>
  );
}
