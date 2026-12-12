import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Logo, type LogoProps } from "../BrandMark/BrandMark.tsx";

export interface NavProps extends ComponentPropsWithRef<"nav"> {
  /** Names the landmark for screen readers. Default "Main". */
  label?: string;
}

/**
 * `.nav`: the header bar. The brand sits left and the links right; on
 * mobile the links wrap to a second row that scrolls sideways.
 */
export function Nav({ label = "Main", className, ...props }: NavProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-ink tablet:flex-nowrap",
        className,
      )}
      {...props}
    />
  );
}

/** `.nav-brand`: the sun mark and name, pushing the links to the right. */
export function NavBrand({ className, ...props }: LogoProps) {
  return <Logo className={cn("mr-auto", className)} {...props} />;
}

/** `.nav-links`: a scrolling second row on mobile, inline from tablet up. */
export function NavLinks({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "order-last flex basis-full items-center gap-4 overflow-x-auto scrollbar-none tablet:order-none tablet:basis-auto tablet:overflow-visible",
        className,
      )}
      {...props}
    />
  );
}

export interface NavLinkProps extends ComponentPropsWithRef<"a"> {
  /** The page you are on: marked `aria-current="page"` and set in `accent`. */
  current?: boolean;
  /** Use your router's link, e.g. Next's `<Link>`. */
  asChild?: boolean;
}

/** A link in the bar: 14px, `accent` on hover and when current, 44px tall on touch. */
export function NavLink({
  current = false,
  asChild = false,
  className,
  ...props
}: NavLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      aria-current={current ? "page" : undefined}
      className={cn(
        "font-body text-input-text whitespace-nowrap no-underline hover:text-accent pointer-coarse:inline-flex pointer-coarse:min-h-touch pointer-coarse:items-center",
        current ? "text-accent" : "text-ink",
        className,
      )}
      {...props}
    />
  );
}
