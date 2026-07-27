import { Wordmark } from "@/components/brand/Wordmark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LogoutButton } from "./LogoutButton";

export function DashboardHeader({
  userName,
  userEmail,
}: {
  userName: string | null;
  userEmail: string;
}) {
  const display = userName ?? userEmail;
  const initial = display.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-ink-200 bg-white/80 backdrop-blur-md dark:border-ink-800 dark:bg-ink-950/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Wordmark href="/dashboard" size="md" />
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2.5 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 sm:flex dark:border-ink-800 dark:bg-ink-900">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-medium text-white">
              {initial}
            </div>
            <div className="text-sm leading-none text-ink-800 dark:text-ink-100">
              {display}
            </div>
          </div>
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
