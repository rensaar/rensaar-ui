import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";

export type BrandMarkProps = Omit<ComponentPropsWithRef<"span">, "children">;

/**
 * The sun mark: a plain solid disc in `accent`, the one round shape in the
 * design system. It sizes to the surrounding text (0.8em) and follows the
 * theme. It is decorative; the name beside it carries the meaning.
 */
export function BrandMark({ className, ...props }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-sun shrink-0 rounded-full bg-accent",
        className,
      )}
      {...props}
    />
  );
}

export interface LogoProps extends ComponentPropsWithRef<"span"> {
  /** The name set beside the mark. Default "Rensaar". */
  name?: string;
  /** Render your own element, e.g. a home link: `<Logo asChild><a href="/" /></Logo>`. */
  asChild?: boolean;
}

/**
 * The lockup: the sun mark left of the name in Barlow Condensed 600, the disc
 * 0.8x the name's size with a 0.45x gap. Set its size with a text style
 * (`brand-nav` by default); the proportions follow. Never frame it in a
 * blueprint or recolour the disc.
 */
export function Logo({
  name = "Rensaar",
  asChild = false,
  className,
  children,
  ...props
}: LogoProps) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp
      className={cn(
        "inline-flex items-center gap-sun-gap font-heading text-brand-nav font-semibold text-ink",
        className,
      )}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      <BrandMark />
      {name}
    </Comp>
  );
}
