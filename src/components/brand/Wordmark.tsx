import Link from "next/link";
import { Logo } from "./Logo";
import { cn } from "@/lib/cn";

export function Wordmark({
  href = "/",
  className,
  size = "md",
}: {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: { logo: 20, text: "text-base" },
    md: { logo: 26, text: "text-lg" },
    lg: { logo: 36, text: "text-2xl" },
  } as const;

  const s = sizes[size];

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 font-display font-medium tracking-tight",
        "text-[color:var(--text-primary)]",
        className,
      )}
    >
      <Logo
        size={s.logo}
        className="text-brand-600 transition-transform duration-300 group-hover:rotate-12 dark:text-brand-400"
      />
      <span className={cn("leading-none", s.text)}>loop</span>
    </Link>
  );
}
