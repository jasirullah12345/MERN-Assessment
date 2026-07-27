"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { api } from "@/lib/api-client";
import { toast } from "@/stores/toast-store";
import { cn } from "@/lib/cn";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onClick() {
    startTransition(async () => {
      try {
        await api("/api/auth/logout", { method: "POST" });
        toast.message("Signed out");
      } catch {
        // Even if the API fails, force navigation — the cookie should be cleared
      } finally {
        router.push("/login");
        router.refresh();
      }
    });
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-label="Sign out"
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 text-sm font-medium text-ink-700 transition-colors",
        "hover:bg-ink-50 hover:text-ink-900",
        "disabled:opacity-60",
        "dark:border-ink-800 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800 dark:hover:text-ink-50",
        className,
      )}
    >
      <LogOut className="h-4 w-4" aria-hidden />
      <span className="hidden sm:inline">Sign out</span>
    </button>
  );
}
