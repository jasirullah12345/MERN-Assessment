"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useUIStore((s) => s.theme);
  const toggle = useUIStore((s) => s.toggleTheme);

  // The server doesn't know the user's theme preference (it's stored in
  // localStorage + resolved by ThemeScript inline in <head>), so the server
  // always renders with the default. To avoid a hydration mismatch on the
  // aria-label and icon opacity, we defer the theme-dependent rendering
  // until after mount, when the store has read the real value.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && theme === "dark";
  const label = mounted
    ? `Switch to ${isDark ? "light" : "dark"} mode`
    : "Toggle theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-lg",
        "border-ink-200 text-ink-700 border bg-white transition-colors",
        "hover:bg-ink-50 hover:text-ink-900",
        "dark:border-ink-800 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800 dark:hover:text-ink-50",
        className,
      )}
    >
      <Sun
        aria-hidden
        className={cn(
          "h-4 w-4 transition-all duration-300",
          isDark
            ? "scale-0 rotate-90 opacity-0"
            : "scale-100 rotate-0 opacity-100",
        )}
      />
      <Moon
        aria-hidden
        className={cn(
          "absolute h-4 w-4 transition-all duration-300",
          isDark
            ? "scale-100 rotate-0 opacity-100"
            : "scale-0 -rotate-90 opacity-0",
        )}
      />
    </button>
  );
}
