import {
  cloneElement,
  isValidElement,
  type ComponentPropsWithRef,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { buttonVariants } from "../Button/button-variants.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface PaginationProps extends ComponentPropsWithRef<"nav"> {
  /** The landmark's name. */
  label?: string;
}

/**
 * Moves through the pages of a long list. Prefer a `PageSummary`, then
 * `PagePrevious` and `PageNext`. Where people jump to a page by number, put a
 * `PageLink` per page between them, with `PageGap` for skipped ranges (from
 * `pageRange`). A list paged by cursor holds `PageFirst` and `PageNext`.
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
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 font-sans text-sm text-muted",
        className,
      )}
    />
  );
}

export interface PageLinkProps extends ComponentPropsWithRef<"a"> {
  /** This is the page on screen: `aria-current="page"`. */
  current?: boolean;
  /** There is no such page (previous on the first, next on the last). */
  disabled?: boolean;
  /** Render your own link element, such as a router's, or a button. */
  asChild?: boolean;
}

/** A page by number. */
export function PageLink({
  current = false,
  disabled = false,
  asChild = false,
  className,
  href,
  children,
  ...props
}: PageLinkProps) {
  // A disabled page is a plain, inert link, so a router link can't be followed.
  const inert =
    asChild && disabled && isValidElement<PropsWithChildren>(children);
  const Comp = asChild && !inert ? Slot.Root : "a";
  return (
    <Comp
      href={disabled ? undefined : href}
      // Without an href an <a> has no role; keep it a (disabled) link.
      role={disabled ? "link" : undefined}
      aria-current={current ? "page" : undefined}
      aria-disabled={disabled ? true : undefined}
      {...props}
      className={cn(
        buttonVariants({ variant: "ghost", size: "sm" }),
        "min-w-control-sm px-2 tabular-nums pointer-coarse:min-w-control-md",
        current && "bg-brand-subtle text-brand-text hover:bg-brand-subtle",
        disabled && "pointer-events-none",
        className,
      )}
    >
      {inert ? children.props.children : children}
    </Comp>
  );
}

/** An ellipsis for the pages left out. */
export function PageGap({
  className,
  ...props
}: ComponentPropsWithRef<"span">) {
  return (
    <span {...props} className={cn("min-w-control-sm text-center", className)}>
      …
    </span>
  );
}

/** Where this page sits in the list, on the left: "Showing 21–40 of 128". */
export function PageSummary({
  className,
  ...props
}: ComponentPropsWithRef<"p">) {
  return <p {...props} className={cn("flex-1 tabular-nums", className)} />;
}

export type PageStepProps = Omit<PageLinkProps, "current">;

/**
 * First, previous and next share this: a small secondary button that is a
 * link. With `asChild`, the child (a router link) keeps its props and gets
 * the label as its content. A disabled step is always a plain, inert link,
 * so a router link can't make it navigable.
 */
function PageStep({
  label,
  before,
  after,
  asChild = false,
  disabled = false,
  className,
  href,
  children,
  ...props
}: PageStepProps & {
  label: string;
  before?: LucideIcon;
  after?: LucideIcon;
}) {
  const slotted = asChild && !disabled && isValidElement(children);
  const Comp = slotted ? Slot.Root : "a";
  const content = (
    <>
      {before ? <Icon icon={before} size="sm" /> : null}
      {label}
      {after ? <Icon icon={after} size="sm" /> : null}
    </>
  );
  return (
    <Comp
      href={disabled ? undefined : href}
      // Without an href an <a> has no role; keep it a (disabled) link.
      role={disabled ? "link" : undefined}
      aria-disabled={disabled ? true : undefined}
      {...props}
      className={cn(
        buttonVariants({ variant: "secondary", size: "sm" }),
        disabled && "pointer-events-none",
        className,
      )}
    >
      {slotted
        ? cloneElement(
            children as ReactElement<{ children?: ReactNode }>,
            undefined,
            content,
          )
        : content}
    </Comp>
  );
}

export interface PageButtonProps extends PageStepProps {
  /** The words on the button, for another language. */
  label?: string;
}

/**
 * Back to the first page, for a list paged by cursor, which can't go back
 * one page. Disable it on the first page.
 */
export function PageFirst({ label = "First page", ...props }: PageButtonProps) {
  return <PageStep label={label} {...props} />;
}

/** The previous page. Disable it on the first page. */
export function PagePrevious({
  label = "Previous",
  ...props
}: PageButtonProps) {
  return <PageStep label={label} before={ChevronLeft} {...props} />;
}

/** The next page. Disable it on the last page. */
export function PageNext({ label = "Next", ...props }: PageButtonProps) {
  return <PageStep label={label} after={ChevronRight} {...props} />;
}

/**
 * The pages to show: the first and last, and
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
