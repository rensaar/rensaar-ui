import {
  cloneElement,
  isValidElement,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  type LucideIcon,
} from "lucide-react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { buttonVariants } from "../Button/button-variants.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface PaginationProps extends ComponentPropsWithRef<"nav"> {
  /** The landmark's name. */
  label?: string;
}

/**
 * Moves through the pages of a long list: a `PageSummary`, then
 * `PagePrevious` and `PageNext`. A list paged by cursor, which can only go
 * forward, has `PageFirst` in place of `PagePrevious`.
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

/** Where this page sits in the list, on the left: "Showing 21–40 of 128", or "Showing 41–60" with no total. */
export function PageSummary({
  className,
  ...props
}: ComponentPropsWithRef<"p">) {
  return <p {...props} className={cn("flex-1 tabular-nums", className)} />;
}

export interface PageStepProps extends ComponentPropsWithRef<"a"> {
  /** There is no such page (previous on the first, next on the last). */
  disabled?: boolean;
  /** Render your own link element, such as a router's, or a button. */
  asChild?: boolean;
}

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
export function PageFirst({ label = "First", ...props }: PageButtonProps) {
  return <PageStep label={label} before={ChevronsLeft} {...props} />;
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
