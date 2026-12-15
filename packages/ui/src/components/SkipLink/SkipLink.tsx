import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface SkipLinkProps extends ComponentPropsWithRef<"a"> {
  /** Where the link goes: the page's `<main>`. Default "#main". */
  href?: string;
}

/**
 * The page's first focusable element, hidden until a keyboard reaches it. It
 * moves focus to the page's `<main id="main" tabIndex={-1}>`. `AppShell`
 * renders one; on a page with the top `Nav`, put it first, before the header.
 */
export function SkipLink({
  href = "#main",
  className,
  children = "Skip to content",
  ...props
}: SkipLinkProps) {
  return (
    <a
      href={href}
      className={cn(
        "absolute top-3 left-3 z-tooltip inline-flex h-control-md items-center rounded-sm bg-surface-raised px-button-padding-md font-sans text-md font-medium text-strong no-underline shadow-md not-focus:sr-only",
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}
