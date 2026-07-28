"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type CheckFn = (
  password: string,
  userInputs?: (string | number)[],
) => {
  score: 0 | 1 | 2 | 3 | 4;
  feedback: { warning: string; suggestions: string[] };
};

let checkFn: CheckFn | null = null;
let loadingPromise: Promise<void> | null = null;

// Dynamic import — zxcvbn's dictionaries are heavy (~150 KB gzipped);
// keep them out of the initial bundle.
async function ensureZxcvbn(): Promise<void> {
  if (checkFn) return;
  if (!loadingPromise) {
    loadingPromise = (async () => {
      const [core, common, en] = await Promise.all([
        import("@zxcvbn-ts/core"),
        import("@zxcvbn-ts/language-common"),
        import("@zxcvbn-ts/language-en"),
      ]);
      const factory = new core.ZxcvbnFactory({
        translations: en.translations,
        dictionary: { ...common.dictionary, ...en.dictionary },
        graphs: common.adjacencyGraphs,
      });
      checkFn = (password, userInputs) =>
        factory.check(password, userInputs) as ReturnType<CheckFn>;
    })();
  }
  return loadingPromise;
}

const LABELS = ["Very weak", "Weak", "Fair", "Strong", "Very strong"] as const;

type Result = { score: 0 | 1 | 2 | 3 | 4; feedback: string };

export function PasswordStrength({
  password,
  userInputs = [],
  onScoreChange,
  minScore = 2,
}: {
  password: string;
  userInputs?: string[];
  onScoreChange?: (score: number) => void;
  minScore?: number;
}) {
  const [computed, setComputed] = useState<Result | null>(null);

  // Result shown to the user: whatever we last computed, but ONLY if we still
  // have a password. Deriving in render (instead of setState-in-effect) avoids
  // the cascading-render pattern React 19 warns about.
  const result: Result | null = password ? computed : null;

  useEffect(() => {
    if (!password) {
      onScoreChange?.(-1);
      return;
    }
    let cancelled = false;
    void (async () => {
      await ensureZxcvbn();
      if (cancelled || !checkFn) return;
      const r = checkFn(password, userInputs);
      const feedback =
        r.feedback.warning ||
        r.feedback.suggestions[0] ||
        (r.score >= 3 ? "Nice." : "Keep going.");
      setComputed({ score: r.score, feedback });
      onScoreChange?.(r.score);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [password, userInputs.join("|")]);

  const shownScore = result?.score ?? 0;
  const meets = result ? result.score >= minScore : false;

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => {
          const active = result !== null && shownScore > i;
          return (
            <div
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-all duration-300",
                !active && "bg-ink-200 dark:bg-ink-800",
                active && shownScore <= 1 && "bg-danger-500",
                active && shownScore === 2 && "bg-amber-500",
                active && shownScore >= 3 && "bg-emerald-500",
              )}
            />
          );
        })}
      </div>
      {result && (
        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span
            className={cn(
              "font-medium",
              shownScore <= 1 && "text-danger-600 dark:text-danger-500",
              shownScore === 2 && "text-amber-600 dark:text-amber-500",
              shownScore >= 3 && "text-emerald-600 dark:text-emerald-500",
            )}
          >
            {LABELS[shownScore]}
            {!meets && ` — need at least "${LABELS[minScore] ?? "Fair"}"`}
          </span>
          <span className="text-ink-500 dark:text-ink-400">
            {result.feedback}
          </span>
        </div>
      )}
    </div>
  );
}
