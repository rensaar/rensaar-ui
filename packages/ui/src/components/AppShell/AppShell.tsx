"use client";

import {
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useState,
} from "react";
import { Dialog as Primitive, Slot } from "radix-ui";
import { Menu } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { BrandMark } from "../BrandMark/BrandMark.tsx";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { SkipLink } from "../SkipLink/SkipLink.tsx";
import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";

interface ShellState {
  /** The sidebar is the icons-only rail from 600 to 1023px. */
  railTablet: boolean;
  /** The sidebar is the rail from 1024px up. */
  railDesktop: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  navLabel: string;
  mainId: string;
  account: ReactNode;
}

const ShellContext = createContext<ShellState | null>(null);
/** Set inside the mobile sheet, where every name shows and links close it. */
const SheetContext = createContext(false);

function useShell(part: string): ShellState {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error(`<${part}> must be inside <AppShell>.`);
  return shell;
}

/**
 * Classes that hide a name where the sidebar is the rail, keeping it for
 * screen readers.
 */
function railHidden(shell: ShellState, inSheet: boolean): string {
  if (inSheet) return "";
  return cn(
    shell.railTablet && "tablet:sr-only",
    shell.railDesktop ? "desktop:sr-only" : "desktop:not-sr-only",
  );
}

export interface AppShellProps extends ComponentPropsWithRef<"div"> {
  /** The `<Sidebar>`. */
  sidebar: ReactNode;
  /**
   * Show the rail (icons only) from 1024px up too, for screens that need the
   * width. From 600 to 1023px the sidebar is the rail unless `expanded`.
   */
  collapsed?: boolean;
  /** Keep the full sidebar from 600 to 1023px. */
  expanded?: boolean;
  /** Whether the mobile sheet is open. Pass with `onOpenChange` to control it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Names the sidebar's landmark. Default "Main". */
  navLabel?: string;
  /** The skip link's words. Default "Skip to content". */
  skipLinkLabel?: string;
  /**
   * The id of the page's `<main>` (`AppShellBody`), where the skip link goes.
   * Default "main".
   */
  mainId?: string;
  /**
   * The signed-in person's account control, usually an avatar that opens a
   * menu. Every `AppShellHeader` shows it at the right end of its bar.
   */
  account?: ReactNode;
}

/**
 * `.shell`: the frame of an app screen with several sections, a sidebar of
 * the sections beside the page. Use it for apps; marketing pages and
 * single-purpose tools keep the top `Nav`, and one app never uses both.
 * From 1024px the sidebar is `sidebar-width` wide; from 600 to 1023px it is
 * the `sidebar-rail-width` rail of icons; below 600px it leaves the page and
 * the header's menu button opens it as a sheet over the scrim. Its first
 * focusable element is a skip link to the page's `<main>` (design system
 * 1.10), hidden until a keyboard reaches it.
 */
export function AppShell({
  sidebar,
  collapsed = false,
  expanded = false,
  open: openProp,
  onOpenChange,
  navLabel = "Main",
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
  const shell: ShellState = {
    railTablet: !expanded,
    railDesktop: collapsed,
    open,
    setOpen,
    navLabel,
    mainId,
    account,
  };
  return (
    <ShellContext.Provider value={shell}>
      <TooltipProvider>
        <Primitive.Root open={open} onOpenChange={setOpen}>
          <div
            className={cn("flex min-h-dvh bg-bg text-ink", className)}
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
  "flex flex-col gap-4 overflow-y-auto bg-bg px-2 py-4 text-ink";

export type SidebarProps = ComponentPropsWithRef<"nav">;

/**
 * `.sidebar`: the app's sections on `bg` behind a `divider` hairline, no
 * fill and no shadow, so the page stays the loudest thing on screen. It
 * stays in view as the page scrolls. Below 600px it is a sheet: `shadow-lg`
 * over `color-scrim`, closing on Escape, the scrim or choosing a link.
 */
export function Sidebar({ className, children, ...props }: SidebarProps) {
  const shell = useShell("Sidebar");
  return (
    <>
      <nav
        aria-label={shell.navLabel}
        className={cn(
          sidebarClasses,
          "sticky top-0 hidden h-dvh shrink-0 border-r border-divider tablet:flex",
          shell.railTablet
            ? "tablet:w-sidebar-rail-width"
            : "tablet:w-sidebar-width",
          shell.railDesktop
            ? "desktop:w-sidebar-rail-width"
            : "desktop:w-sidebar-width",
          className,
        )}
        {...props}
      >
        {children}
      </nav>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-50 bg-scrim tablet:hidden">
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
              "fixed inset-y-0 left-0 w-sidebar-width max-w-17/20 border-r border-divider shadow-lg",
            )}
          >
            <Primitive.Title className="sr-only">
              {shell.navLabel}
            </Primitive.Title>
            <nav
              aria-label={shell.navLabel}
              className="flex flex-1 flex-col gap-4"
            >
              <SheetContext.Provider value={true}>
                {children}
              </SheetContext.Provider>
            </nav>
          </Primitive.Content>
        </Primitive.Overlay>
      </Primitive.Portal>
    </>
  );
}

export interface SidebarBrandProps extends ComponentPropsWithRef<"span"> {
  /** The name beside the sun mark. Default "Rensaar". */
  name?: string;
  /** Render your own element, usually a home link. */
  asChild?: boolean;
}

/** The sun-mark lockup at the top of the sidebar; on the rail, the mark alone. */
export function SidebarBrand({
  name = "Rensaar",
  asChild = false,
  className,
  children,
  ...props
}: SidebarBrandProps) {
  const shell = useShell("SidebarBrand");
  const inSheet = useContext(SheetContext);
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp
      className={cn(
        "flex items-center gap-sun-gap px-3 py-1 font-heading text-brand-nav font-semibold text-ink no-underline",
        !inSheet && shell.railTablet && "tablet:justify-center tablet:px-0",
        !inSheet &&
          (shell.railDesktop
            ? "desktop:justify-center desktop:px-0"
            : "desktop:justify-start desktop:px-3"),
        className,
      )}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      <BrandMark />
      <span className={railHidden(shell, inSheet)}>{name}</span>
    </Comp>
  );
}

export interface SidebarGroupProps extends ComponentPropsWithRef<"div"> {
  /** A heading for the group, in the table-head style. Hidden on the rail. */
  label?: ReactNode;
}

/** `.sidebar-group`: a run of links, with an optional label. */
export function SidebarGroup({
  label,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const shell = useShell("SidebarGroup");
  const inSheet = useContext(SheetContext);
  return (
    <div className={cn("grid", className)} {...props}>
      {label ? (
        <span
          className={cn(
            "px-3 pt-2 pb-1 font-body text-table-head text-muted uppercase",
            railHidden(shell, inSheet),
          )}
        >
          {label}
        </span>
      ) : null}
      {children}
    </div>
  );
}

/** `.sidebar-foot`: a last group (settings, account) held at the bottom. */
export function SidebarFooter({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return <SidebarGroup className={cn("mt-auto", className)} {...props} />;
}

export interface SidebarLinkProps extends ComponentPropsWithRef<"a"> {
  /** A Lucide icon. It is all the rail shows. */
  icon: LucideIcon;
  /** The page you are on: ink, with the tab's accent rule on its left edge. */
  current?: boolean;
  /**
   * Use your router's link, with the name inside it:
   * `<SidebarLink asChild icon={Map}><Link href="/layouts">Layouts</Link></SidebarLink>`.
   */
  asChild?: boolean;
  /** The section's name, or with `asChild` the link that holds it. */
  children: ReactNode;
}

/**
 * `.sidebar-link`: an icon and a name, 14px in `text-muted`, `accent` on
 * hover, `target-min` tall (44px on touch). The current one is ink with a
 * `tab-indicator` accent rule on its left. On the rail the name goes to
 * screen readers and a tooltip.
 */
export function SidebarLink({
  icon,
  current = false,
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
  const name = child ? child.props.children : children;
  const inner = (
    <>
      <Icon icon={icon} size="iconButton" />
      <span className={railHidden(shell, inSheet)}>{name}</span>
    </>
  );
  const Comp = child ? Slot.Root : "a";
  const link = (
    <Comp
      aria-current={current ? "page" : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (inSheet) shell.setOpen(false);
      }}
      className={cn(
        "relative flex min-h-min items-center gap-3 px-3 font-body text-input-text no-underline hover:text-accent focus-visible:-outline-offset-2 pointer-coarse:min-h-touch",
        current
          ? "text-ink before:absolute before:inset-y-2 before:left-0 before:w-tab-indicator before:bg-accent"
          : "text-muted",
        !inSheet && shell.railTablet && "tablet:justify-center tablet:px-0",
        !inSheet &&
          (shell.railDesktop
            ? "desktop:justify-center desktop:px-0"
            : "desktop:justify-start desktop:px-3"),
        className,
      )}
      {...props}
    >
      {child ? cloneElement(child, undefined, inner) : inner}
    </Comp>
  );
  if (inSheet || !(shell.railTablet || shell.railDesktop)) return link;
  return (
    <Tooltip
      content={name}
      side="right"
      className={cn(
        "hidden",
        shell.railTablet && "tablet:block",
        shell.railDesktop ? "desktop:block" : "desktop:hidden",
      )}
    >
      {link}
    </Tooltip>
  );
}

export interface AppShellHeaderProps extends ComponentPropsWithRef<"header"> {
  /** The menu button's name. Default "Open navigation". */
  menuLabel?: string;
}

/**
 * `.shell-header`: the page's title and its main action over a hairline.
 * Below 600px it starts with the menu button that opens the sidebar. It ends
 * with the shell's `account` control, the same on every page (an extension:
 * the design system has no account position yet).
 */
export function AppShellHeader({
  menuLabel = "Open navigation",
  className,
  children,
  ...props
}: AppShellHeaderProps) {
  const shell = useShell("AppShellHeader");
  return (
    <header
      className={cn(
        "flex items-center gap-3 border-b border-divider px-3 py-3 tablet:px-4 desktop:px-6",
        className,
      )}
      {...props}
    >
      <Primitive.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={menuLabel}
          className="tablet:hidden"
        >
          <Icon icon={Menu} size="iconButton" />
        </Button>
      </Primitive.Trigger>
      {children}
      {shell.account != null && (
        <div data-shell-account="" className="flex shrink-0 items-center">
          {shell.account}
        </div>
      )}
    </header>
  );
}

/**
 * `.shell-title`: the page's title, Barlow Condensed 20px (`heading-4`), 18px
 * below 600px. It takes the room, pushing the actions to the right.
 */
export function AppShellTitle({
  className,
  ...props
}: ComponentPropsWithRef<"h1">) {
  return (
    <h1
      className={cn(
        "m-0 mr-auto min-w-0 font-heading text-heading-4-mobile font-semibold text-ink tablet:text-heading-4",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `.shell-body`: the page, the `<main>` landmark. The skip link moves focus
 * here (`tabIndex` -1), which takes it without a ring.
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
        "focus:outline-none",
        "flex-1 px-3 py-4 tablet:px-4 tablet:py-6 desktop:px-6",
        className,
      )}
      {...props}
    />
  );
}
