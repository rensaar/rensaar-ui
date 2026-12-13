import { Loader, LoaderCircle } from "lucide-react";
import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export type SpinnerVariant = "ring" | "spokes";

export interface SpinnerProps extends ComponentPropsWithRef<"span"> {
  /** What is loading, for screen readers. */
  label?: string;
  /**
   * `ring` (the default): Lucide's loader-circle, turning once every
   * `duration-spinner`. `spokes`: Lucide's loader, held still while a wave
   * of light runs clockwise round its eight spokes.
   */
  variant?: SpinnerVariant;
}

/**
 * `.spinner` (design system 1.11): a Lucide loader in `accent` at stroke
 * 1.5, `spinner-size` inline; pass a larger `size-*` to centre one in an
 * empty region. Both variants slow to `duration-reduced` under reduced
 * motion. Pair it with text saying what is happening.
 */
export function Spinner({
  label = "Loading",
  variant = "ring",
  className,
  ...props
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      data-variant={variant}
      {...props}
      className={cn(
        "inline-block size-spinner-size shrink-0 text-accent",
        className,
      )}
    >
      {variant === "spokes" ? (
        <Icon icon={Loader} className="block size-full spinner-wave" />
      ) : (
        <Icon
          icon={LoaderCircle}
          className="block size-full animate-spinner motion-reduce:animation-reduced"
        />
      )}
    </span>
  );
}
