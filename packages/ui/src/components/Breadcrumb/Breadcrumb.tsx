import { Children, type ComponentPropsWithRef } from "react";
import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface BreadcrumbProps extends ComponentPropsWithRef<"nav"> {
  /** The landmark's name. */
  label?: string;
}

/**
 * Where the current page sits, above the title of a nested page. Put a
 * `BreadcrumbLink` per level above and a `BreadcrumbPage` last: three levels
 * at most. Beyond that, replace the middle with a `BreadcrumbGap`.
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
      className={cn(
        "min-w-0 font-sans text-sm leading-md text-muted",
        className,
      )}
    >
      <ol className="flex min-w-0 items-center gap-1.5">
        {Children.toArray(children).map((item, i, all) => (
          <li
            key={
              typeof item === "object" && "key" in item ? item.key : String(i)
            }
            className={cn(
              "flex items-center gap-1.5",
              // The current page gives way first when there is no room.
              i === all.length - 1 ? "min-w-0" : "shrink-0",
            )}
          >
            {i > 0 ? (
              <Icon
                icon={ChevronRight}
                size="sm"
                className="shrink-0 text-disabled"
              />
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

/** A level above. */
export function BreadcrumbLink({
  asChild = false,
  className,
  ...props
}: BreadcrumbLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      {...props}
      className={cn(
        "touch-area rounded-xs whitespace-nowrap text-muted hover:text-strong",
        className,
      )}
    />
  );
}

/** Levels left out of the middle. */
export function BreadcrumbGap({
  label = "More levels",
  ...props
}: ComponentPropsWithRef<"span"> & { label?: string }) {
  return (
    <span {...props}>
      <span aria-hidden="true">…</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** The current page: not a link, `aria-current="page"`. */
export function BreadcrumbPage({
  className,
  ...props
}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-current="page"
      {...props}
      className={cn("truncate font-medium text-strong", className)}
    />
  );
}
