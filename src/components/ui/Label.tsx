import * as React from "react";
import { cn } from "@/lib/cn";

type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  hint?: React.ReactNode;
};

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  function Label({ className, children, hint, ...rest }, ref) {
    return (
      <label
        ref={ref}
        className={cn(
          "text-ink-800 dark:text-ink-100 mb-1.5 flex items-center justify-between text-sm font-medium",
          className,
        )}
        {...rest}
      >
        <span>{children}</span>
        {hint && (
          <span className="text-ink-400 text-xs font-normal">{hint}</span>
        )}
      </label>
    );
  },
);
