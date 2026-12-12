import type { ComponentPropsWithRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { BlueprintCorners } from "../Blueprint/Blueprint.tsx";

/**
 * `.btn` and its variants from the design system's bundle.css. Labels are
 * `button-label` (Barlow Condensed 14px / 600). Focus and the 45% disabled
 * state come from the theme's base layer, so they are not restyled here.
 */
export const buttonVariants = cva(
  [
    "relative inline-flex cursor-pointer items-center justify-center gap-button-gap border px-button-padding-inline py-2",
    "font-heading text-button-label font-semibold text-ink no-underline select-none",
    "pointer-coarse:min-h-touch",
    "[&_svg]:block [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        /** The one main action of a view: the solid object on the board. */
        primary:
          "border-accent bg-accent text-bg hover:bg-accent-700 active:bg-accent-800",
        /** Secondary actions: a control edge and an ink tint on hover. */
        secondary:
          "border-control bg-transparent hover:bg-ink/7 active:bg-ink/14",
        /** Tertiary, text-like actions: no border, no corner marks. */
        ghost:
          "border-transparent bg-transparent px-1 text-accent hover:bg-accent-100 active:bg-accent-100 active:text-accent-700",
        /** Only to confirm a destructive action, in the primary's place. */
        danger:
          "border-error bg-error text-bg hover:border-error-700 hover:bg-error-700 active:border-error-800 active:bg-error-800",
      },
      size: {
        default: "",
        /** Icon only, 36px square (44px on touch). Give it an aria-label. */
        icon: "size-min p-0 pointer-coarse:size-touch",
      },
      block: {
        true: "mt-2 w-full",
        false: "",
      },
    },
    defaultVariants: { variant: "secondary", size: "default", block: false },
  },
);

type ButtonVariants = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;

export interface ButtonProps
  extends ComponentPropsWithRef<"button">, ButtonVariants {
  /**
   * Render your own element, usually a link: `<Button asChild><a href="/x">Go</a></Button>`.
   * Use `aria-disabled` on a disabled link.
   */
  asChild?: boolean;
}

/** Primary, secondary and danger buttons are blueprint objects; ghost is not. */
const FRAMED: ReadonlySet<ButtonVariant> = new Set([
  "primary",
  "secondary",
  "danger",
]);

/**
 * An action. Keep one `primary` per view; `danger` replaces the primary only
 * when confirming a destructive action. Icon-only buttons need an
 * `aria-label`.
 */
export function Button({
  variant,
  size,
  block,
  asChild = false,
  className,
  children,
  type,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, block }), className);
  const framed = FRAMED.has(variant ?? "secondary");
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        <Slot.Slottable>{children}</Slot.Slottable>
        {framed ? <BlueprintCorners /> : null}
      </Slot.Root>
    );
  }
  return (
    <button type={type ?? "button"} className={classes} {...props}>
      {children}
      {framed ? <BlueprintCorners /> : null}
    </button>
  );
}
