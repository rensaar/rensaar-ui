import { Children, type ComponentPropsWithRef, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../Menu/Menu.tsx";

export interface BreadcrumbProps extends ComponentPropsWithRef<"nav"> {
  /** The landmark's name. */
  label?: string;
  /** The "…" button's name. Default "Show 2 more levels". */
  moreLabel?: (hidden: number) => string;
}

/**
 * Where the current page sits, above the title of a nested page. Put a
 * `BreadcrumbLink` per level above and a `BreadcrumbPage` last. Beyond three
 * levels it keeps the first and the last two, and a "…" button opens a menu of
 * the rest.
 */
export function Breadcrumb({
  label = "Breadcrumb",
  moreLabel = (n) => `Show ${String(n)} more ${n === 1 ? "level" : "levels"}`,
  className,
  children,
  ...props
}: BreadcrumbProps) {
  const levels = Children.toArray(children);
  const hidden = levels.slice(1, -2);
  const shown =
    hidden.length > 0
      ? [
          levels[0],
          <More key="more" label={moreLabel(hidden.length)}>
            {hidden}
          </More>,
          ...levels.slice(-2),
        ]
      : levels;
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
        {shown.map((item, i, all) => (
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

/** The levels left out of the middle, in order. */
function More({ label, children }: { label: string; children: ReactNode[] }) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={label}
        className="touch-area inline-flex h-control-xs min-w-control-xs cursor-pointer items-center justify-center rounded-xs px-1 text-muted hover:bg-state-hover hover:text-strong aria-expanded:bg-state-hover aria-expanded:text-strong"
      >
        …
      </MenuTrigger>
      <MenuContent align="start" className="min-w-0">
        {children.map((level, i) => (
          <MenuItem key={i} asChild>
            {level}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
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
