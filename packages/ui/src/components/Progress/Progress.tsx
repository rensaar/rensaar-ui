import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

const BAR = {
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning-solid",
  danger: "bg-danger",
} as const;

export interface ProgressProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** How far along, from 0 to `max`. */
  value: number;
  max?: number;
  /** For a usage meter: `warning` past 80%, `danger` past 95%. */
  tone?: keyof typeof BAR;
  /** What is under way, for screen readers ("Uploading invoices"). */
  "aria-label": string;
}

/**
 * A bar for a task whose share done you know. When you don't know it and it
 * takes a few seconds, use a `Spinner`; for a page that is loading, use
 * `Skeleton`.
 */
export function Progress({
  value,
  max = 100,
  tone = "brand",
  className,
  ...props
}: ProgressProps) {
  // A value past either end would be announced as more than all of it.
  const now = Math.min(max, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={now}
      {...props}
      className={cn(
        "h-1.5 overflow-hidden rounded-full bg-muted shadow-field",
        className,
      )}
    >
      <div
        className={cn("sheen h-full rounded-full", BAR[tone])}
        // The one value that comes from data, not the theme: the bar's length.
        style={{ width: `${String(max > 0 ? (now / max) * 100 : 0)}%` }}
      />
    </div>
  );
}
