"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, User, Lock, Gift } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PasswordStrength } from "./PasswordStrength";
import { api, ApiError } from "@/lib/api-client";
import { toast } from "@/stores/toast-store";

type Me = {
  id: string;
  email: string;
  name: string | null;
  referralCode: string;
  points: number;
};

const MIN_SCORE = 2;

export function RegisterForm({
  initialReferralCode,
}: {
  initialReferralCode?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState(initialReferralCode ?? "");
  const [passwordScore, setPasswordScore] = useState(-1);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [topError, setTopError] = useState<string | null>(null);

  const userInputs = useMemo(
    () => [email, name].filter(Boolean),
    [email, name],
  );

  const strengthOk = passwordScore >= MIN_SCORE;
  const canSubmit =
    !pending && email.length > 3 && password.length >= 8 && strengthOk;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTopError(null);
    setFieldErrors({});
    if (!strengthOk) {
      setFieldErrors({ password: "Please choose a stronger password." });
      return;
    }
    startTransition(async () => {
      try {
        const user = await api<Me>("/api/auth/register", {
          method: "POST",
          body: {
            email,
            password,
            name: name || undefined,
            referralCode: referralCode || undefined,
          },
        });
        toast.success(
          `Welcome, ${user.name ?? user.email}`,
          "Your account is ready.",
        );
        router.push("/dashboard");
        router.refresh();
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.code === "VALIDATION_FAILED" && Array.isArray(err.details)) {
            const map: Record<string, string> = {};
            for (const issue of err.details as Array<{
              path: (string | number)[];
              message: string;
            }>) {
              const key = String(issue.path[0]);
              if (!map[key]) map[key] = issue.message;
            }
            setFieldErrors(map);
            setTopError("Please fix the errors above.");
          } else if (err.code === "EMAIL_TAKEN") {
            setFieldErrors({ email: "An account with this email exists." });
            setTopError(err.message);
          } else if (err.code === "INVALID_REFERRAL_CODE") {
            setFieldErrors({ referralCode: "This code is not valid." });
            setTopError(err.message);
          } else {
            setTopError(err.message);
          }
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
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-ink-500 dark:text-ink-400">
          Join Loop, get your referral link, and start earning.
        </p>
      </div>

      {initialReferralCode && (
        <div className="flex items-start gap-3 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2.5 text-sm text-brand-900 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-100">
          <Gift className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            You were invited to Loop. Your inviter gets 10 points when you
            join.
          </div>
        </div>
      )}

      {topError && (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 px-3 py-2 text-sm text-danger-800 dark:border-danger-500/40 dark:bg-danger-500/10 dark:text-danger-200"
        >
          {topError}
        </div>
      )}

      <div>
        <Label htmlFor="name">Name (optional)</Label>
        <Input
          id="name"
          type="text"
          autoComplete="name"
          leftAdornment={<User className="h-4 w-4" />}
          value={name}
          onChange={(e) => setName(e.target.value)}
          invalid={!!fieldErrors.name}
          placeholder="Alex Rivera"
        />
        {fieldErrors.name && (
          <p className="mt-1 text-xs text-danger-600">{fieldErrors.name}</p>
        )}
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          leftAdornment={<Mail className="h-4 w-4" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          invalid={!!fieldErrors.email}
          required
          placeholder="you@example.com"
        />
        {fieldErrors.email && (
          <p className="mt-1 text-xs text-danger-600">{fieldErrors.email}</p>
        )}
      </div>

      <div>
        <Label htmlFor="password" hint="At least 8 characters">
          Password
        </Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          leftAdornment={<Lock className="h-4 w-4" />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          invalid={!!fieldErrors.password}
          required
          minLength={8}
          placeholder="••••••••"
        />
        <PasswordStrength
          password={password}
          userInputs={userInputs}
          minScore={MIN_SCORE}
          onScoreChange={setPasswordScore}
        />
        {fieldErrors.password && (
          <p className="mt-1 text-xs text-danger-600">{fieldErrors.password}</p>
        )}
      </div>

      <div>
        <Label htmlFor="referralCode" hint="Optional">
          Referral code
        </Label>
        <Input
          id="referralCode"
          type="text"
          leftAdornment={<Gift className="h-4 w-4" />}
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value)}
          invalid={!!fieldErrors.referralCode}
          placeholder="From a friend?"
        />
        {fieldErrors.referralCode && (
          <p className="mt-1 text-xs text-danger-600">
            {fieldErrors.referralCode}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        loading={pending}
        disabled={!canSubmit}
        className="w-full"
      >
        Create account
      </Button>

      <p className="text-center text-sm text-ink-500 dark:text-ink-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
