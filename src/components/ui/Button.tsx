import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

const base =
  "inline-flex items-center justify-center gap-2 font-medium tracking-tight " +
  "transition-all duration-200 " +
  "disabled:cursor-not-allowed disabled:opacity-60 " +
  "active:scale-[0.98] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white shadow-soft " +
    "hover:bg-brand-700 hover:shadow-lifted " +
    "dark:bg-brand-500 dark:hover:bg-brand-400",
  secondary:
    "bg-white text-ink-900 border border-ink-200 shadow-soft " +
    "hover:bg-ink-50 hover:border-ink-300 " +
    "dark:bg-ink-800 dark:text-ink-50 dark:border-ink-700 dark:hover:bg-ink-700",
  ghost:
    "bg-transparent text-ink-700 hover:bg-ink-100 " +
    "dark:text-ink-200 dark:hover:bg-ink-800",
  danger:
    "bg-danger-600 text-white shadow-soft hover:bg-danger-500 " +
    "dark:bg-danger-500 dark:hover:bg-danger-600",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm rounded-md",
  md: "h-10 px-4 text-sm rounded-lg",
  lg: "h-12 px-5 text-base rounded-lg",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading,
      leftIcon,
      rightIcon,
      className,
      children,
      disabled,
      type = "button",
      ...rest
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...rest}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  },
);
