import type { ComponentPropsWithRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn.ts";

export const badgeVariants = cva(
  "inline-flex h-badge-height shrink-0 items-center gap-1 px-2 font-sans text-xs font-medium whitespace-nowrap [&_svg]:size-icon-xs",
  {
    variants: {
      tone: {
        /** Drafts and inactive states. */
        neutral: "bg-muted text-default shadow-hairline",
        /** The plan, the version in use: ours, not a status. */
        brand:
          "bg-brand-subtle text-brand-text inset-ring inset-ring-brand-border",
        /** Settled: paid, exported. */
        success:
          "bg-success-subtle text-success-text inset-ring inset-ring-success-border",
        /** Needs attention soon: pending, in review. */
        warning:
          "bg-warning-subtle text-warning-text inset-ring inset-ring-warning-border",
        /** Gone wrong: overdue, failed. */
        danger:
          "bg-danger-subtle text-danger-text inset-ring inset-ring-danger-border",
        /** A quiet fact, such as a version number. */
        outline: "bg-transparent text-default shadow-hairline-strong",
      },
      pill: { true: "rounded-full px-2.5", false: "rounded-xs" },
    },
    defaultVariants: { tone: "neutral", pill: false },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export interface BadgeProps extends ComponentPropsWithRef<"span"> {
  tone?: BadgeTone;
  /** Fully rounded ends. */
  pill?: boolean;
}

/**
 * A short status label on a row, card or header. The word carries the
 * meaning and the tint supports it, so never rely on colour alone. Badges
 * aren't clickable: use a `Pill` for a filter.
 */
export function Badge({ tone, pill, className, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone, pill }), className)} {...props} />
  );
}

export interface CountProps extends ComponentPropsWithRef<"span"> {
  /** `brand` for something new to look at, such as unread items. */
  tone?: "neutral" | "brand";
}

/** A number beside a tab or a navigation item. */
export function Count({ tone = "neutral", className, ...props }: CountProps) {
  return (
    <span
      className={cn(
        "inline-flex h-count-height min-w-count-height shrink-0 items-center justify-center rounded-full px-1.5 font-sans text-2xs font-medium tabular-nums",
        tone === "brand" ? "bg-brand text-on-brand" : "bg-muted text-muted",
        className,
      )}
      {...props}
    />
  );
}

const DOT = {
  neutral: "bg-current text-disabled",
  success: "bg-success",
  warning: "bg-warning-solid",
  danger: "bg-danger",
  live: "bg-success shadow-status-live",
} as const;

export interface StatusDotProps extends ComponentPropsWithRef<"span"> {
  /** `live` is success with a halo: running right now. */
  tone?: keyof typeof DOT;
}

/**
 * A dot and a word, for a status column where many badges would be loud. The
 * word is required: the dot alone says nothing to someone who can't see it.
 */
export function StatusDot({
  tone = "neutral",
  className,
  children,
  ...props
}: StatusDotProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-sans text-sm whitespace-nowrap text-default",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn("size-status-dot shrink-0 rounded-full", DOT[tone])}
      />
      {children}
    </span>
  );
}
