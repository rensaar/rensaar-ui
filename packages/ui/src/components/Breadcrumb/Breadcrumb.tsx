import { Children, type ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";

export interface BreadcrumbProps extends ComponentPropsWithRef<"nav"> {
  /** The landmark's name. */
  label?: string;
}

/**
 * `.breadcrumb`: the path to the current page, in `body-sm`. Put a
 * `BreadcrumbLink` per level above and a `BreadcrumbPage` last; the `/`
 * separators are drawn between them. The trail wraps on narrow screens.
 */
export function Breadcrumb({
  label = "Breadcrumb",
  className,
  children,
  ...props
}: BreadcrumbProps) {
  return (
    <nav
      aria-label={label}
      {...props}
      className={cn("font-body text-body-sm text-ink", className)}
    >
      <ol className="flex flex-wrap items-center gap-1">
        {Children.toArray(children).map((item, i) => (
          <li
            key={
              typeof item === "object" && "key" in item ? item.key : String(i)
            }
            className="flex items-center gap-1"
          >
            {i > 0 ? (
              <span aria-hidden="true" className="text-muted">
                /
              </span>
            ) : null}
            {item}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface BreadcrumbLinkProps extends ComponentPropsWithRef<"a"> {
  /** Render your own link element, such as a router's. */
  asChild?: boolean;
}

/** An ancestor: an `accent` link, underlined on hover. */
export function BreadcrumbLink({
  asChild = false,
  className,
  ...props
}: BreadcrumbLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      {...props}
      className={cn("text-accent no-underline hover:underline", className)}
    />
  );
}

/** The current page: `ink`, not a link, `aria-current="page"`. */
export function BreadcrumbPage({
  className,
  ...props
}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-current="page"
      {...props}
      className={cn("text-ink", className)}
    />
  );
}
