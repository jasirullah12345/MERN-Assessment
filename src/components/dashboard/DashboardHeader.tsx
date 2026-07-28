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
    <header className="border-ink-200 dark:border-ink-800 dark:bg-ink-950/70 sticky top-0 z-30 border-b bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Wordmark href="/dashboard" size="md" />
        <div className="flex items-center gap-2">
          <div className="border-ink-200 dark:border-ink-800 dark:bg-ink-900 hidden items-center gap-2.5 rounded-lg border bg-white px-2.5 py-1.5 sm:flex">
            <div className="bg-brand-600 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium text-white">
              {initial}
            </div>
            <div className="text-ink-800 dark:text-ink-100 text-sm leading-none">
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
