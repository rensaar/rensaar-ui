import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface ProgressProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** How far along, from 0 to `max`. Leave it out when the amount is unknown. */
  value?: number;
  max?: number;
  /** What is under way, for screen readers ("Uploading invoices"). */
  "aria-label": string;
}

/**
 * `.progress`: a `progress-height` track of `neutral-200` with an `accent`
 * bar. Without a `value` it is indeterminate: a 35% bar sweeps across over
 * `duration-progress`, slowing to `duration-reduced` under reduced motion.
 */
export function Progress({
  value,
  max = 100,
  className,
  ...props
}: ProgressProps) {
  const known = value !== undefined;
  const pct = known ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={known ? value : undefined}
      data-state={known ? "determinate" : "indeterminate"}
      {...props}
      className={cn(
        "relative h-progress-height overflow-hidden bg-neutral-200",
        className,
      )}
    >
      <div
        className={cn(
          "h-full bg-accent",
          !known && "w-7/20 animate-progress motion-reduce:animation-reduced",
        )}
        // The one value that comes from data, not the theme: the bar's length.
        style={known ? { width: `${String(pct)}%` } : undefined}
      />
    </div>
  );
}
