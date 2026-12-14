import {
  cloneElement,
  isValidElement,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft } from "lucide-react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface PaginationProps extends ComponentPropsWithRef<"nav"> {
  /** The landmark's name. */
  label?: string;
}

/**
 * `.pagination`: a row of square page links that wraps on narrow screens.
 * Hold `PagePrevious`, a `PageLink` per page (with `PageGap` for skipped
 * ranges, from `pageRange`) and `PageNext`. A list paged by cursor, which
 * knows no page numbers, holds `PageFirst` and `PageNext` alone.
 */
export function Pagination({
  label = "Pages",
  className,
  ...props
}: PaginationProps) {
  return (
    <nav
      aria-label={label}
      {...props}
      className={cn("flex flex-wrap items-center gap-1", className)}
    />
  );
}

export interface PageLinkProps extends ComponentPropsWithRef<"a"> {
  /** This is the page on screen: filled in `accent`, `aria-current="page"`. */
  current?: boolean;
  /** There is no such page (previous on the first, next on the last). */
  disabled?: boolean;
  /** Render your own link element, such as a router's, or a button. */
  asChild?: boolean;
}

/**
 * `.page`: a `target-min` square (44px on touch) in `data` figures. Hover
 * fills `accent-100` with `accent-700` text; the current page fills
 * `accent` with `bg` text; a disabled one drops to 45%.
 */
export function PageLink({
  current = false,
  disabled = false,
  asChild = false,
  className,
  href,
  ...props
}: PageLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      href={disabled ? undefined : href}
      // Without an href an <a> has no role; keep it a (disabled) link.
      role={disabled ? "link" : undefined}
      aria-current={current ? "page" : undefined}
      aria-disabled={disabled ? true : undefined}
      {...props}
      className={cn(
        "inline-flex h-min min-w-min cursor-pointer items-center justify-center border border-transparent px-2",
        "font-dense text-data text-ink tabular-nums no-underline",
        "pointer-coarse:h-touch pointer-coarse:min-w-touch",
        current
          ? "bg-accent text-bg"
          : "bg-transparent hover:bg-accent-100 hover:text-accent-700",
        disabled && "pointer-events-none",
        className,
      )}
    />
  );
}

/** `.page-gap`: an ellipsis for the pages left out, in `muted`. */
export function PageGap({
  className,
  ...props
}: ComponentPropsWithRef<"span">) {
  return (
    <span
      {...props}
      className={cn(
        "min-w-page-gap-width text-center font-dense text-data text-muted",
        className,
      )}
    >
      …
    </span>
  );
}

export type PageStepProps = Omit<PageLinkProps, "current">;

/**
 * Previous and next share this. With `asChild`, the child (a router link)
 * keeps its props and gets the chevron as its content. A disabled step is
 * always a plain, inert link, so a router link can't make it navigable.
 */
function PageStep({
  icon,
  asChild = false,
  disabled = false,
  children,
  ...props
}: PageStepProps & { icon: typeof ChevronLeft }) {
  const glyph = <Icon icon={icon} size="iconButton" />;
  const slotted = asChild && !disabled && isValidElement(children);
  return (
    <PageLink {...props} disabled={disabled} asChild={slotted}>
      {slotted
        ? cloneElement(
            children as ReactElement<{ children?: ReactNode }>,
            undefined,
            glyph,
          )
        : glyph}
    </PageLink>
  );
}

/**
 * The first page: Lucide `chevrons-left`, labelled "First page". For a list
 * paged by cursor, which can go forward or back to the start but not back
 * one page. Disable it on the first page. Extension (ARCHITECTURE §8.4).
 */
export function PageFirst({
  "aria-label": label = "First page",
  ...props
}: PageStepProps) {
  return <PageStep icon={ChevronsLeft} aria-label={label} {...props} />;
}

/** The previous page: Lucide `chevron-left`, labelled "Previous page". */
export function PagePrevious({
  "aria-label": label = "Previous page",
  ...props
}: PageStepProps) {
  return <PageStep icon={ChevronLeft} aria-label={label} {...props} />;
}

/** The next page: Lucide `chevron-right`, labelled "Next page". */
export function PageNext({
  "aria-label": label = "Next page",
  ...props
}: PageStepProps) {
  return <PageStep icon={ChevronRight} aria-label={label} {...props} />;
}

/**
 * The pages to show, as the design system asks: the first and last, and
 * `siblings` (two) either side of the current one, with `"gap"` where pages
 * are left out. `pageRange(7, 20)` → 1, gap, 5, 6, 7, 8, 9, gap, 20.
 */
export function pageRange(
  current: number,
  count: number,
  siblings = 2,
): (number | "gap")[] {
  const pages = new Set([1, count]);
  for (let p = current - siblings; p <= current + siblings; p++)
    if (p >= 1 && p <= count) pages.add(p);
  const sorted = [...pages].filter((p) => p >= 1).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  for (const p of sorted) {
    const last = out.at(-1);
    if (typeof last === "number" && p - last === 2) out.push(last + 1);
    else if (typeof last === "number" && p - last > 2) out.push("gap");
    out.push(p);
  }
  return out;
}
