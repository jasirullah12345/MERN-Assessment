import { cn } from "@/lib/cn";

/**
 * Loop mark — two overlapping rings evoking a referral loop.
 * Uses currentColor so it inherits from parent (text-brand-600 etc).
 */
export function Logo({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id="loop-grad" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="16"
        r="8"
        fill="none"
        stroke="url(#loop-grad)"
        strokeWidth="3"
      />
      <circle
        cx="20"
        cy="16"
        r="8"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeOpacity="0.9"
      />
    </svg>
  );
}
