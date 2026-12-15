import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface SpinnerProps extends ComponentPropsWithRef<"span"> {
  /** What is loading, for screen readers. */
  label?: string;
  /** `lg` to centre one in an empty region. */
  size?: "md" | "lg";
}

/**
 * Something is loading and you don't know how far along it is: a few seconds
 * at most. It slows down under reduced motion. Pair it with text saying what
 * is happening.
 */
export function Spinner({
  label = "Loading",
  size = "md",
  className,
  ...props
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      {...props}
      className={cn(
        "inline-block shrink-0 animate-spinner spinner-track motion-reduce:animation-reduced",
        size === "lg" ? "size-icon-xl" : "size-icon-md",
        className,
      )}
    />
  );
}
