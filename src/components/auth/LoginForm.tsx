"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { api, ApiError } from "@/lib/api-client";
import { toast } from "@/stores/toast-store";

type Me = {
  id: string;
  email: string;
  name: string | null;
  referralCode: string;
  points: number;
};

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [topError, setTopError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTopError(null);
    startTransition(async () => {
      try {
        const user = await api<Me>("/api/auth/login", {
          method: "POST",
          body: { email, password },
        });
        toast.success(`Welcome back, ${user.name ?? user.email}`);
        router.push(next && next.startsWith("/") ? next : "/dashboard");
        router.refresh();
      } catch (err) {
        if (err instanceof ApiError) {
          // Generic error — do not reveal which of email/password was wrong
          setTopError(err.message);
          toast.error(err.message);
        } else {
          setTopError("Something went wrong. Please try again.");
          toast.error("Unexpected error");
        }
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink-900 dark:text-ink-50">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-ink-500 dark:text-ink-400">
          Sign in to see your points and referrals.
        </p>
      </div>

      {topError && (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 px-3 py-2 text-sm text-danger-800 dark:border-danger-500/40 dark:bg-danger-500/10 dark:text-danger-200"
        >
          {topError}
        </div>
      )}

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          leftAdornment={<Mail className="h-4 w-4" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@example.com"
        />
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          leftAdornment={<Lock className="h-4 w-4" />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="••••••••"
        />
      </div>

      <Button
        type="submit"
        size="lg"
        loading={pending}
        disabled={pending || !email || !password}
        className="w-full"
      >
        Sign in
      </Button>

      <p className="text-center text-sm text-ink-500 dark:text-ink-400">
        New here?{" "}
        <Link
          href="/register"
          className="font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
