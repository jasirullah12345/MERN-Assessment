import { Logo } from "@/components/brand/Logo";

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-ink-200 dark:border-ink-800">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-ink-500 sm:flex-row dark:text-ink-400">
        <div className="flex items-center gap-2">
          <Logo size={16} className="text-brand-600 dark:text-brand-400" />
          <span className="font-display">loop</span>
          <span aria-hidden>·</span>
          <span>Built as a MERN assessment · {new Date().getFullYear()}</span>
        </div>
        <div className="text-xs">Made with Next.js, Prisma, PostgreSQL.</div>
      </div>
    </footer>
  );
}
