import * as React from "react";
import { cn } from "@/lib/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  leftAdornment?: React.ReactNode;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { className, invalid, leftAdornment, disabled, ...rest },
    ref,
  ) {
    return (
      <div
        className={cn(
          "group relative flex h-11 items-center rounded-lg border bg-white transition-colors",
          "dark:bg-ink-900",
          invalid
            ? "border-danger-500 focus-within:border-danger-500 focus-within:ring-2 focus-within:ring-danger-500/25"
            : "border-ink-200 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/25 dark:border-ink-700 dark:focus-within:border-brand-400",
          disabled && "opacity-60",
          className,
        )}
      >
        {leftAdornment && (
          <span className="pl-3 text-ink-400" aria-hidden>
            {leftAdornment}
          </span>
        )}
        <input
          ref={ref}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={cn(
            "peer h-full w-full flex-1 bg-transparent px-3 text-sm outline-none",
            "text-ink-900 placeholder:text-ink-400 dark:text-ink-50 dark:placeholder:text-ink-500",
            "disabled:cursor-not-allowed",
          )}
          {...rest}
        />
      </div>
    );
  },
);
