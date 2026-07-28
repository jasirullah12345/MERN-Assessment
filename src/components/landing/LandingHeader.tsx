import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function LandingHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
      <Wordmark size="md" />
      <nav className="flex items-center gap-2">
        <ThemeToggle />
        <Link
          href="/login"
          className="text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800 hidden rounded-lg px-3 py-2 text-sm font-medium sm:inline-block"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="bg-brand-600 shadow-soft hover:bg-brand-700 hover:shadow-lifted dark:bg-brand-500 dark:hover:bg-brand-400 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all"
        >
          Get started
        </Link>
      </nav>
    </header>
  );
}
