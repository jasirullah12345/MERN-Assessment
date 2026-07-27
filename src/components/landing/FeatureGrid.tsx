import { KeyRound, Link2, ShieldCheck } from "lucide-react";

const FEATURES = [
  {
    icon: Link2,
    title: "One link, always yours",
    body: "Get a unique referral link the moment you sign up. Share it anywhere — every join through it counts toward your points.",
  },
  {
    icon: KeyRound,
    title: "Instant, atomic rewards",
    body: "Points land on your account the moment a referral joins. No delays, no double-counting — enforced at the database, not the app.",
  },
  {
    icon: ShieldCheck,
    title: "Serious about your data",
    body: "Argon2id password hashing, httpOnly session cookies, and rate-limited endpoints — no session tokens in localStorage, ever.",
  },
] as const;

export function FeatureGrid() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-24">
      <div className="mb-12 max-w-2xl">
        <div className="text-xs font-medium tracking-wide text-brand-600 uppercase dark:text-brand-400">
          How it works
        </div>
        <h2 className="mt-2 font-display text-3xl leading-tight font-medium tracking-tight text-ink-900 md:text-4xl dark:text-ink-50">
          Small enough to explain in three points.
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <article
            key={title}
            className="group relative overflow-hidden rounded-2xl border border-ink-200 bg-white p-7 shadow-soft transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lifted dark:border-ink-800 dark:bg-ink-900 dark:hover:border-brand-700"
          >
            <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
              <Icon className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="mb-2 font-display text-lg font-medium tracking-tight text-ink-900 dark:text-ink-50">
              {title}
            </h3>
            <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-400">
              {body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
