"use client";

import {
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Dialog as Primitive, Slot } from "radix-ui";
import { ChevronDown, Menu } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { desktopQuery } from "../../lib/media.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";
import { scrimClasses } from "../../lib/floating.ts";
import { Count, type CountProps } from "../Badge/Badge.tsx";
import { BrandMark } from "../BrandMark/BrandMark.tsx";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { SkipLink } from "../SkipLink/SkipLink.tsx";
import { TooltipProvider } from "../Tooltip/Tooltip.tsx";

interface ShellState {
  open: boolean;
  setOpen: (open: boolean) => void;
  navLabel: string;
  closeLabel: string;
  mainId: string;
  account: ReactNode;
}

const ShellContext = createContext<ShellState | null>(null);
/** Set inside the navigation sheet, where a link closes it. */
const SheetContext = createContext(false);

function useShell(part: string): ShellState {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error(`<${part}> must be inside <AppShell>.`);
  return shell;
}

export interface AppShellProps extends ComponentPropsWithRef<"div"> {
  /** The `<Sidebar>`. */
  sidebar: ReactNode;
  /** Whether the navigation sheet is open. Pass with `onOpenChange` to control it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Names the sidebar's landmark. Default "Main". */
  navLabel?: string;
  /** The sheet's close button's name. Default "Close navigation". */
  closeLabel?: string;
  /** The skip link's words. Default "Skip to content". */
  skipLinkLabel?: string;
  /**
   * The id of the page's `<main>` (`AppShellBody`), where the skip link goes.
   * Default "main".
   */
  mainId?: string;
  /**
   * The signed-in person's account control, usually an `AccountMenu`. Every
   * `AppShellHeader` shows it at the right end of its bar.
   */
  account?: ReactNode;
}

/**
 * The frame of an app with several sections: a sidebar of the sections, a
 * bar across the top and the page. From 1024px the sidebar is pinned on the
 * left; below that it is a sheet that the bar's menu button opens. Its first
 * focusable element is a skip link to the page. A single-purpose tool keeps
 * the top `Nav`; one app never uses both.
 */
export function AppShell({
  sidebar,
  open: openProp,
  onOpenChange,
  navLabel = "Main",
  closeLabel = "Close navigation",
  skipLinkLabel = "Skip to content",
  mainId = "main",
  account,
  className,
  children,
  ...props
}: AppShellProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  // The sheet is for narrow windows. Left open in a wide one it would be
  // hidden but still block the page, so it closes as the sidebar appears.
  const close = useRef(setOpen);
  useEffect(() => {
    close.current = setOpen;
  });
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia(desktopQuery);
    const closeIfWide = () => {
      if (wide.matches) close.current(false);
    };
    closeIfWide();
    wide.addEventListener("change", closeIfWide);
    return () => {
      wide.removeEventListener("change", closeIfWide);
    };
  }, [open]);
  return (
    <ShellContext.Provider
      value={{ open, setOpen, navLabel, closeLabel, mainId, account }}
    >
      <TooltipProvider>
        <Primitive.Root open={open} onOpenChange={setOpen}>
          <div
            className={cn(
              "flex min-h-dvh bg-default font-sans text-md text-default",
              className,
            )}
            {...props}
          >
            <SkipLink href={`#${mainId}`}>{skipLinkLabel}</SkipLink>
            {sidebar}
            <div className="flex min-w-0 flex-1 flex-col">{children}</div>
          </div>
        </Primitive.Root>
      </TooltipProvider>
    </ShellContext.Provider>
  );
}

const sidebarClasses =
  "flex-col gap-1 overflow-y-auto border-r border-default bg-subtle p-3 font-sans";

export type SidebarProps = ComponentPropsWithRef<"nav">;

/**
 * The app's sections: a `SidebarBrand`, `SidebarGroup`s of `SidebarLink`s
 * and a `SidebarFooter`. It stays in view as the page scrolls. As a sheet it
 * closes on Escape, on the scrim and on choosing a link.
 */
export function Sidebar({ className, children, ...props }: SidebarProps) {
  const shell = useShell("Sidebar");
  return (
    <>
      <nav
        aria-label={shell.navLabel}
        className={cn(
          sidebarClasses,
          "sticky top-0 hidden h-dvh w-sidebar-width shrink-0 desktop:flex",
          className,
        )}
        {...props}
      >
        {children}
      </nav>
      <Primitive.Portal>
        <Primitive.Overlay className={cn(scrimClasses, "desktop:hidden")}>
          <Primitive.Content
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              // Start on the page you are on, not the first link.
              const current =
                event.currentTarget instanceof HTMLElement
                  ? event.currentTarget.querySelector<HTMLElement>(
                      '[aria-current="page"]',
                    )
                  : null;
              if (current) {
                event.preventDefault();
                current.focus();
              }
            }}
            className={cn(
              sidebarClasses,
              "fixed inset-y-0 left-0 flex w-sheet-nav-width max-w-5/6 shadow-xl outline-hidden",
              "animate-nav-sheet data-[state=closed]:animate-exit motion-reduce:animate-fade",
            )}
          >
            <Primitive.Title className="sr-only">
              {shell.navLabel}
            </Primitive.Title>
            <nav
              aria-label={shell.navLabel}
              className="flex flex-1 flex-col gap-1"
            >
              <SheetContext.Provider value={true}>
                {children}
              </SheetContext.Provider>
            </nav>
            {/* Centred on the brand's row. */}
            <div className="absolute top-3 right-3 flex h-avatar-lg items-center">
              <Primitive.Close asChild>
                <HintedButton label={shell.closeLabel} />
              </Primitive.Close>
            </div>
          </Primitive.Content>
        </Primitive.Overlay>
      </Primitive.Portal>
    </>
  );
}

export interface SidebarBrandProps extends ComponentPropsWithRef<"span"> {
  /** The name beside the sun mark: the product or the workspace. Default "Rensaar". */
  name?: string;
  /** Render your own element, usually a home link. */
  asChild?: boolean;
  /**
   * It opens a menu of workspaces: shows a chevron at the end. Pass the menu's button with `asChild`.
   */
  switcher?: boolean;
}

/** The sun mark and a name at the top of the sidebar. */
export function SidebarBrand({
  name = "Rensaar",
  asChild = false,
  switcher = false,
  className,
  children,
  ...props
}: SidebarBrandProps) {
  useShell("SidebarBrand");
  const inSheet = useContext(SheetContext);
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp
      className={cn(
        "mb-2 flex h-avatar-lg shrink-0 items-center gap-2 rounded-sm px-2 text-md font-weight-display text-strong no-underline",
        asChild && "cursor-pointer hover:bg-state-hover",
        // Clear of the sheet's close button.
        inSheet && "mr-8",
        className,
      )}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      <BrandMark />
      <span className="truncate">{name}</span>
      {switcher ? (
        <Icon icon={ChevronDown} size="sm" className="ml-auto text-muted" />
      ) : null}
    </Comp>
  );
}

export interface SidebarGroupProps extends ComponentPropsWithRef<"div"> {
  /** A quiet name over the group. */
  label?: ReactNode;
}

/** A run of links, with an optional label. */
export function SidebarGroup({
  label,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  useShell("SidebarGroup");
  return (
    <div
      className={cn("flex flex-col gap-px not-first:mt-3", className)}
      {...props}
    >
      {label ? (
        <span className="px-2 pb-1 text-section-label text-muted">{label}</span>
      ) : null}
      {children}
    </div>
  );
}

/** A last group (settings, help) held at the bottom over a hairline. */
export function SidebarFooter({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <SidebarGroup
      className={cn(
        "border-t border-default pt-3 not-first:mt-auto",
        className,
      )}
      {...props}
    />
  );
}

export interface SidebarLinkProps extends ComponentPropsWithRef<"a"> {
  /** A Lucide icon, or an `<Avatar size="xs">` for a person. */
  icon: LucideIcon | ReactElement;
  /** The page you are on. */
  current?: boolean;
  /** How many things are in the section. */
  count?: number;
  /** `brand` when the count is of something new, such as unread items. */
  countTone?: CountProps["tone"];
  /**
   * Use your router's link, with the name inside it:
   * `<SidebarLink asChild icon={Map}><Link href="/layouts">Layouts</Link></SidebarLink>`.
   */
  asChild?: boolean;
  /** The section's name, one or two words, or with `asChild` the link that holds it. */
  children: ReactNode;
}

/** One section. The current one is a raised chip. */
export function SidebarLink({
  icon,
  current = false,
  count,
  countTone,
  asChild = false,
  className,
  children,
  onClick,
  ...props
}: SidebarLinkProps) {
  const shell = useShell("SidebarLink");
  const inSheet = useContext(SheetContext);
  const child: ReactElement<{ children?: ReactNode }> | null =
    asChild && isValidElement<{ children?: ReactNode }>(children)
      ? children
      : null;
  const inner = (
    <>
      {isValidElement(icon) ? (
        icon
      ) : (
        <Icon
          icon={icon}
          className={current ? "text-brand-text" : "text-muted"}
        />
      )}
      <span className="truncate">
        {child ? child.props.children : children}
      </span>
      {count === undefined ? null : (
        <Count tone={countTone} className="ml-auto">
          {count}
        </Count>
      )}
    </>
  );
  const Comp = child ? Slot.Root : "a";
  return (
    <Comp
      aria-current={current ? "page" : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (inSheet) shell.setOpen(false);
      }}
      className={cn(
        "flex min-h-menu-item-height items-center gap-2.5 rounded-sm px-2 text-md font-medium no-underline pointer-coarse:min-h-touch",
        current
          ? "bg-surface-raised text-strong shadow-button-secondary"
          : "text-default hover:bg-state-hover hover:text-strong",
        className,
      )}
      {...props}
    >
      {child ? cloneElement(child, undefined, inner) : inner}
    </Comp>
  );
}

export interface AppShellHeaderProps extends ComponentPropsWithRef<"header"> {
  /** The menu button's name. Default "Open navigation". */
  menuLabel?: string;
}

/**
 * The bar across the top of the page, on glass, with a shadow once the page
 * scrolls under it: where you are on the left (an `AppShellTitle` or a
 * `Breadcrumb`), search and the account on the right. The page's main action
 * goes in the page, not here. Below 1024px it starts with the menu button.
 */
export function AppShellHeader({
  menuLabel = "Open navigation",
  className,
  children,
  ...props
}: AppShellHeaderProps) {
  const shell = useShell("AppShellHeader");
  const scrolled = useScrolled();
  return (
    <header
      data-scrolled={scrolled ? "" : undefined}
      className={cn(
        "sticky top-0 z-sticky flex min-h-topbar-height shrink-0 items-center gap-3 px-margin-mobile glass transition-shadow data-scrolled:shadow-glass-scrolled tablet:px-margin-tablet desktop:px-margin-desktop",
        className,
      )}
      {...props}
    >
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
      {/* Takes the free room, so an auto margin inside can't move the account. */}
      <div className="flex min-w-0 flex-1 items-center gap-3">{children}</div>
      {shell.account != null && (
        <div data-shell-account="" className="flex shrink-0 items-center">
          {shell.account}
        </div>
      )}
    </header>
  );
}

/** The page's title in the bar. It takes the room and is cut when there is none. */
export function AppShellTitle({
  className,
  ...props
}: ComponentPropsWithRef<"h1">) {
  return (
    <h1
      className={cn(
        "mr-auto min-w-0 truncate text-heading-4 text-strong",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The page, the `<main>` landmark. The skip link moves focus here
 * (`tabIndex` -1), which takes it without a ring.
 */
export function AppShellBody({
  className,
  ...props
}: ComponentPropsWithRef<"main">) {
  const shell = useContext(ShellContext);
  return (
    <main
      id={shell?.mainId ?? "main"}
      tabIndex={-1}
      className={cn(
        "mx-auto w-full max-w-app flex-1 px-margin-mobile pt-5 pb-12 outline-none tablet:px-margin-tablet tablet:pt-6 desktop:px-margin-desktop",
        className,
      )}
      {...props}
    />
  );
}

/** True once the page has scrolled under the bar. */
function useScrolled(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("scroll", onChange, { passive: true });
      return () => {
        window.removeEventListener("scroll", onChange);
      };
    },
    () => window.scrollY > 0,
    () => false,
  );
}
