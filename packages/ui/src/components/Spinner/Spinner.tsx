import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface SpinnerProps extends ComponentPropsWithRef<"span"> {
  /** What is loading, for screen readers. */
  label?: string;
}

/**
 * `.spinner`: the registration mark "+" in `accent`, turning a quarter
 * every `duration-spinner` (never a ring: the sun mark is the one round
 * shape). `spinner-size` inline; pass a larger `size-*` to centre one in an
 * empty region. Pair it with text saying what is happening.
 */
export function Spinner({
  label = "Loading",
  className,
  ...props
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      {...props}
      className={cn(
        "relative inline-block size-spinner-size shrink-0 text-accent",
        "animate-spinner motion-reduce:animation-reduced",
        "before:absolute before:top-0 before:left-1/2 before:h-full before:w-choice-stroke before:-translate-x-1/2 before:bg-current",
        "after:absolute after:top-1/2 after:left-0 after:h-choice-stroke after:w-full after:-translate-y-1/2 after:bg-current",
        className,
      )}
    />
  );
}
