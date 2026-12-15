import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Logo, type LogoProps } from "../BrandMark/BrandMark.tsx";

export interface NavProps extends ComponentPropsWithRef<"nav"> {
  /** Names the landmark for screen readers. Default "Main". */
  label?: string;
}

/**
 * The top bar of a single-purpose tool: the brand left and a few links. On
 * mobile the links take a second row that scrolls sideways. An app with
 * several sections uses `AppShell` instead; one app never uses both.
 */
export function Nav({ label = "Main", className, ...props }: NavProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "sticky top-0 z-sticky flex min-h-topbar-height flex-wrap items-center gap-x-6 gap-y-1 px-margin-mobile py-2 font-sans text-md glass tablet:flex-nowrap tablet:px-margin-tablet desktop:px-margin-desktop",
        className,
      )}
      {...props}
    />
  );
}

/** The sun mark and name, pushing what follows to the right. */
export function NavBrand({ className, ...props }: LogoProps) {
  return <Logo className={cn("mr-auto touch-area", className)} {...props} />;
}

/** The links: a scrolling second row on mobile, inline from tablet up. */
export function NavLinks({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "order-last flex basis-full items-center gap-6 overflow-x-auto scrollbar-none tablet:order-none tablet:basis-auto tablet:overflow-visible",
        className,
      )}
      {...props}
    />
  );
}

export interface NavLinkProps extends ComponentPropsWithRef<"a"> {
  /** The page you are on: marked `aria-current="page"` and set strong. */
  current?: boolean;
  /** Use your router's link, e.g. Next's `<Link>`. */
  asChild?: boolean;
}

/** A link in the bar, 44px tall on touch. */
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
        "inline-flex h-control-md items-center rounded-sm font-medium whitespace-nowrap no-underline hover:text-strong focus-visible:focus-inside pointer-coarse:h-control-lg",
        current ? "text-strong" : "text-muted",
        className,
      )}
      {...props}
    />
  );
}
