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
        className="bg-brand-400/25 dark:bg-brand-500/20 pointer-events-none absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full blur-3xl"
      />
      <div
        aria-hidden
        className="bg-brand-200/40 dark:bg-brand-800/20 pointer-events-none absolute top-40 -right-20 h-[300px] w-[300px] rounded-full blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-16 px-6 pt-16 pb-24 md:grid-cols-[1.1fr_1fr] md:pt-24 md:pb-32">
        {/* Left — copy */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="border-ink-200 text-ink-700 dark:border-ink-800 dark:bg-ink-900/60 dark:text-ink-200 inline-flex items-center gap-2 rounded-full border bg-white/70 px-3 py-1 text-xs font-medium backdrop-blur"
          >
            <Sparkles className="text-brand-600 dark:text-brand-400 h-3.5 w-3.5" />
            Every referral earns points, instantly.
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: "easeOut" }}
            className="font-display text-ink-900 dark:text-ink-50 mt-5 text-5xl leading-[1.05] font-medium tracking-tight md:text-6xl"
          >
            Grow your circle,
            <br />
            <span className="from-brand-600 to-brand-400 bg-gradient-to-br bg-clip-text text-transparent">
              earn as you go.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-ink-600 dark:text-ink-300 mt-5 max-w-md text-lg leading-relaxed"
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
              className="group bg-ink-900 shadow-lifted hover:bg-ink-800 dark:text-ink-900 dark:hover:bg-ink-100 inline-flex h-12 items-center gap-2 rounded-lg px-6 text-base font-medium text-white transition-all dark:bg-white"
            >
              Create your account
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="border-ink-200 text-ink-800 shadow-soft hover:border-ink-300 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-100 dark:hover:bg-ink-800 inline-flex h-12 items-center gap-2 rounded-lg border bg-white px-6 text-base font-medium transition-all"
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
      <div className="border-ink-200 to-ink-50 shadow-lifted dark:border-ink-800 dark:from-ink-900 dark:to-ink-950 absolute inset-0 rounded-3xl border bg-gradient-to-br from-white" />

      {/* Orbit rings */}
      <motion.div
        aria-hidden
        className="border-brand-500/40 absolute h-80 w-80 rounded-full border"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        <div className="bg-brand-500 absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full shadow-[0_0_20px_rgba(139,92,246,0.7)]" />
      </motion.div>
      <motion.div
        aria-hidden
        className="border-brand-400/50 absolute h-56 w-56 rounded-full border"
        animate={{ rotate: -360 }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
      >
        <div className="bg-brand-400 absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full shadow-[0_0_16px_rgba(167,139,250,0.7)]" />
      </motion.div>

      {/* Center card */}
      <div className="border-ink-200 shadow-lifted dark:border-ink-800 dark:bg-ink-900/95 relative z-10 flex flex-col items-center gap-3 rounded-2xl border bg-white/95 px-8 py-6 backdrop-blur">
        <div className="text-ink-500 dark:text-ink-400 text-xs font-medium tracking-wide uppercase">
          Your total points
        </div>
        <div className="font-display text-ink-900 dark:text-ink-50 text-6xl leading-none font-medium tracking-tight tabular-nums">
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
