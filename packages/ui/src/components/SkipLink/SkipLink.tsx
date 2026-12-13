import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface SkipLinkProps extends ComponentPropsWithRef<"a"> {
  /** Where the link goes: the page's `<main>`. Default "#main". */
  href?: string;
}

/**
 * `.skip-link` (design system 1.10, and on pages with the top `Nav` since
 * 1.13): the page's first focusable element, hidden until a keyboard reaches
 * it, then top left on `bg` at `shadow-md`, 14px ink with the accent focus
 * ring. It moves focus to the page's `<main id="main" tabIndex={-1}>`, which
 * takes it without a ring. `AppShell` renders one; on a page with the top
 * `Nav`, put it first, before the header.
 */
export function SkipLink({
  href = "#main",
  className,
  children = "Skip to content",
  ...props
}: SkipLinkProps) {
  return (
    <a href={href} className={cn(skipLinkClasses, className)} {...props}>
      {children}
    </a>
  );
}

const skipLinkClasses =
  "absolute top-3 left-3 z-60 inline-flex min-h-min items-center bg-bg px-3 font-body text-input-text text-ink no-underline shadow-md not-focus:min-h-0 not-focus:sr-only";
