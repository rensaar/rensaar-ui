import type { ComponentPropsWithRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn.ts";

/** `.tag` and its tints from the design system's bundle.css, in `caption`. */
export const tagVariants = cva(
  "inline-flex items-center px-tag-padding-inline py-tag-padding-block font-body text-caption tracking-tag whitespace-nowrap",
  {
    variants: {
      tone: {
        /** Live or positive states. */
        accent: "bg-accent-100 text-accent-800",
        /** Drafts and inactive states. */
        neutral: "bg-neutral-100 text-neutral-800",
        /** In-between states. */
        outline: "border border-accent text-accent",
        /** Settled: paid, done. */
        success: "bg-success-100 text-success-800",
        /** Needs attention soon: due soon. */
        warning: "bg-warning-100 text-warning-800",
        /** Gone wrong: overdue, failed. */
        error: "bg-error-100 text-error-800",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type TagTone = NonNullable<VariantProps<typeof tagVariants>["tone"]>;

export interface TagProps
  extends ComponentPropsWithRef<"span">, VariantProps<typeof tagVariants> {}

/**
 * A small status or category label. The word carries the meaning; the tint
 * only supports it, so never rely on colour alone.
 */
export function Tag({ tone, className, ...props }: TagProps) {
  return <span className={cn(tagVariants({ tone }), className)} {...props} />;
}
