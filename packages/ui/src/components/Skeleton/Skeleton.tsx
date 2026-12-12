import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface SkeletonProps extends ComponentPropsWithRef<"span"> {
  /**
   * `block` (the default) for an image, chart or card body: give it a
   * height. `text` for a line of text: give it a width.
   */
  variant?: "block" | "text";
}

/**
 * `.skeleton`: a placeholder in the shape of the content while it loads.
 * `color-neutral-200`, square, breathing slowly (`duration-skeleton` on
 * `easing-skeleton`); it holds still under reduced motion. It is hidden from
 * assistive technology: mark the loading region `aria-busy` with a label.
 */
export function Skeleton({
  variant = "block",
  className,
  ...props
}: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "block animate-skeleton bg-neutral-200 motion-reduce:animate-none",
        variant === "text" && "my-1 h-3",
        className,
      )}
      {...props}
    />
  );
}
