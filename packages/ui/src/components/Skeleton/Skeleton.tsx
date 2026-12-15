import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

/** A grey block with a light passing over it, slower under reduced motion. */
export const skeletonClasses = [
  "relative block overflow-hidden bg-skeleton",
  "after:absolute after:inset-0 after:-translate-x-full after:animate-skeleton motion-reduce:after:animation-reduced",
  "after:bg-linear-to-r after:from-transparent after:via-glass-highlight after:to-transparent",
].join(" ");

const SHAPE = {
  block: "rounded-xs",
  text: "my-1 h-3 rounded-xs",
  circle: "rounded-full",
} as const;

export interface SkeletonProps extends ComponentPropsWithRef<"span"> {
  /**
   * `block` (the default) for an image, chart or card body: give it a
   * height. `text` for a line of text: give it a width. `circle` for an
   * avatar: give it a size.
   */
  variant?: keyof typeof SHAPE;
}

/**
 * A placeholder in the shape of the content while it loads. Match the real
 * layout's sizes so nothing jumps, and show it after about 300 ms. It is
 * hidden from assistive technology: mark the loading region `aria-busy`
 * with a label.
 */
export function Skeleton({
  variant = "block",
  className,
  ...props
}: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cn(skeletonClasses, SHAPE[variant], className)}
      {...props}
    />
  );
}
