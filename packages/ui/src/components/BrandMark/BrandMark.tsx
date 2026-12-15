import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";

export type BrandMarkProps = Omit<ComponentPropsWithRef<"svg">, "children">;

/**
 * The sun mark, as drawn in the brand files: a solid steel disc, the same in
 * print. It keeps the print steel although the interface's blue is brighter,
 * because the mark is identity and `brand` is interaction. Decorative: the
 * name beside it carries the meaning. Never outline, rotate or recolour it.
 */
export function BrandMark({ className, ...props }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={cn("size-icon-xl shrink-0 fill-brand-mark", className)}
      {...props}
    >
      <circle cx="50" cy="50" r="50" />
    </svg>
  );
}

export interface LogoProps extends ComponentPropsWithRef<"span"> {
  /** The product's name beside the mark. Default "Rensaar". */
  name?: string;
  /** `md` in the app, `lg` on auth pages and headers with room. */
  size?: "md" | "lg";
  /** On its own dark panel, in both themes: for a footer or a place with no plain ground. */
  inverse?: boolean;
  /** Render your own element, e.g. a home link: `<Logo asChild><a href="/" /></Logo>`. */
  asChild?: boolean;
}

/** The lockup: the sun mark and the product's name in Inter, at the display weight. */
export function Logo({
  name = "Rensaar",
  size = "md",
  inverse = false,
  asChild = false,
  className,
  children,
  ...props
}: LogoProps) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp
      className={cn(
        "inline-flex items-center font-sans whitespace-nowrap no-underline",
        size === "lg" ? "gap-2.5 text-xl tracking-tight" : "gap-2 text-md",
        inverse
          ? "rounded-md bg-inverse px-4 py-3 text-inverse"
          : "rounded-sm text-strong",
        "font-weight-display",
        className,
      )}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      <BrandMark className={inverse ? "fill-brand-mark-inverse" : undefined} />
      {name}
    </Comp>
  );
}
