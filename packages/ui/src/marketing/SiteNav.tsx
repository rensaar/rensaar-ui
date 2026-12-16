"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import { Menu } from "lucide-react";
import { Dialog as Primitive, Slot } from "radix-ui";
import { Button } from "../components/Button/Button.tsx";
import { Icon } from "../components/Icon/Icon.tsx";
import { cn } from "../lib/cn.ts";
import { scrimClasses } from "../lib/floating.ts";
import { HintedButton } from "../lib/hinted-button.tsx";
import { useCloseWhenWide } from "../lib/use-close-when-wide.ts";

/** How far the page scrolls before the bar turns to glass, in CSS pixels. */
const GLASS_AFTER = 8;

const onScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => {
    window.removeEventListener("scroll", notify);
  };
};

// The bar has the side padding and its content the maximum width, as in
// `Section`, `Hero` and `SiteFooter`, so that they all line up.
const barClasses =
  "sticky top-0 z-sticky px-margin-mobile font-sans text-md tablet:px-margin-tablet desktop:px-margin-desktop";
const innerClasses =
  "mx-auto flex h-topbar-height max-w-marketing items-center gap-6";

/** Set inside the sheet, where a link is a full row and closes it. */
const SheetContext = createContext<(() => void) | null>(null);

export interface SiteNavProps extends ComponentPropsWithRef<"header"> {
  /**
   * `minimal` for an app's public pages that aren't marketing, such as a
   * shared report: the logo, a Help link and Sign in, always on glass, with
   * nothing to fold away.
   */
  variant?: "full" | "minimal";
  /** A `SiteLogo` that links home. */
  brand: ReactNode;
  /** The pages, as `SiteNavLink`s: about five. In `minimal`, Help alone. */
  children: ReactNode;
  /** A `SiteNavLink` to the app's sign-in page. On a phone it moves into the sheet. */
  signIn?: ReactNode;
  /** The one primary action: `<Button variant="primary" size="sm">Start free</Button>`. In `minimal`, a secondary Sign in. */
  action?: ReactNode;
  /** Names the links for screen readers. Default "Main". */
  navLabel?: string;
  /** The menu button's name. Default "Open menu". */
  menuLabel?: string;
  /** The sheet's close button's name. Default "Close menu". */
  closeLabel?: string;
}

/**
 * The bar across the top of a marketing site. It is clear at the very top of
 * the page and turns to glass once the page scrolls. Below 1024px the links
 * fold into a menu button that opens them in a sheet.
 */
export function SiteNav({
  variant = "full",
  brand,
  signIn,
  action,
  navLabel = "Main",
  menuLabel = "Open menu",
  closeLabel = "Close menu",
  className,
  children,
  ...props
}: SiteNavProps) {
  const scrolled = useSyncExternalStore(
    onScroll,
    () => window.scrollY > GLASS_AFTER,
    () => false,
  );
  const [open, setOpen] = useState(false);
  useCloseWhenWide(open, setOpen);
  if (variant === "minimal")
    return (
      <header className={cn(barClasses, "glass", className)} {...props}>
        <div className={innerClasses}>
          {brand}
          <div className="ml-auto flex items-center gap-6">
            <nav aria-label={navLabel}>{children}</nav>
            {action}
          </div>
        </div>
      </header>
    );
  return (
    <header
      data-scrolled={scrolled || undefined}
      className={cn(barClasses, scrolled && "glass", className)}
      {...props}
    >
      <div className={innerClasses}>
        {brand}
        <nav
          aria-label={navLabel}
          className="hidden items-center gap-6 desktop:flex"
        >
          {children}
        </nav>
        <div className="ml-auto flex items-center gap-6">
          {signIn ? <div className="hidden tablet:block">{signIn}</div> : null}
          {action}
          <Primitive.Root open={open} onOpenChange={setOpen}>
            <Primitive.Trigger asChild>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                aria-label={menuLabel}
                className="desktop:hidden"
              >
                <Icon icon={Menu} />
              </Button>
            </Primitive.Trigger>
            <Primitive.Portal>
              <Primitive.Overlay className={cn(scrimClasses, "desktop:hidden")}>
                <Primitive.Content
                  aria-describedby={undefined}
                  className={cn(
                    "fixed inset-y-0 left-0 flex w-sheet-nav-width max-w-5/6 flex-col gap-1 overflow-y-auto border-r border-elevated bg-subtle p-3 font-sans text-md shadow-xl outline-hidden",
                    "animate-nav-sheet data-[state=closed]:animate-exit motion-reduce:animate-fade",
                  )}
                >
                  <Primitive.Title className="sr-only">
                    {navLabel}
                  </Primitive.Title>
                  <div
                    className="mb-2 flex h-avatar-lg items-center justify-between gap-2 pl-2"
                    onClick={(event) => {
                      // The brand can be any link, so it can't close the sheet itself.
                      if ((event.target as Element).closest("a"))
                        setOpen(false);
                    }}
                  >
                    {brand}
                    <Primitive.Close asChild>
                      <HintedButton label={closeLabel} />
                    </Primitive.Close>
                  </div>
                  <SheetContext
                    value={() => {
                      setOpen(false);
                    }}
                  >
                    <nav aria-label={navLabel} className="flex flex-col gap-1">
                      {children}
                    </nav>
                    {signIn ? (
                      <div className="mt-2 border-t border-default pt-2 tablet:hidden">
                        {signIn}
                      </div>
                    ) : null}
                  </SheetContext>
                </Primitive.Content>
              </Primitive.Overlay>
            </Primitive.Portal>
          </Primitive.Root>
        </div>
      </div>
    </header>
  );
}

export interface SiteNavLinkProps extends ComponentPropsWithRef<"a"> {
  /** The page you are on: marked `aria-current="page"`. */
  current?: boolean;
  /** Use your router's link, e.g. Next's `<Link>`. */
  asChild?: boolean;
}

/** A link in the bar, which becomes a full row in the sheet. */
export function SiteNavLink({
  current = false,
  asChild = false,
  className,
  onClick,
  ...props
}: SiteNavLinkProps) {
  const closeSheet = useContext(SheetContext);
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      aria-current={current ? "page" : undefined}
      onClick={(event) => {
        onClick?.(event);
        closeSheet?.();
      }}
      className={cn(
        "flex items-center rounded-sm font-medium whitespace-nowrap no-underline hover:text-strong",
        closeSheet
          ? [
              "min-h-menu-item-height px-2 pointer-coarse:min-h-touch",
              current
                ? "bg-surface-raised text-strong shadow-button-secondary"
                : "text-default hover:bg-state-hover",
            ]
          : [
              "h-control-md pointer-coarse:h-control-lg",
              current ? "text-brand-text" : "text-default",
            ],
        className,
      )}
      {...props}
    />
  );
}
