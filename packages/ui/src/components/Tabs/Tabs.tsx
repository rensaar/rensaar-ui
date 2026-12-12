import type { ComponentPropsWithRef } from "react";
import { Tabs as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";

// No "use client" here: these wrap Radix parts, which carry their own.

/**
 * The tabs' state: `defaultValue` (or `value` and `onValueChange`) names the
 * open tab. Holds a `TabList` and a `TabPanel` per tab.
 */
export const Tabs = Primitive.Root;

export type TabListProps = ComponentPropsWithRef<typeof Primitive.List>;

/**
 * `.tabs`: the row of tabs on a `divider` hairline, scrolling sideways
 * without a scrollbar when it is wider than the screen. Give it an
 * `aria-label`. Arrow keys move between tabs.
 */
export function TabList({ className, ...props }: TabListProps) {
  return (
    <Primitive.List
      {...props}
      className={cn(
        "flex gap-4 overflow-x-auto scrollbar-none border-b border-divider",
        className,
      )}
    />
  );
}

export type TabProps = ComponentPropsWithRef<typeof Primitive.Trigger>;

/**
 * `.tab`: `muted` text that turns `accent` on hover; the open tab is `ink`
 * and carries a `tab-indicator` rule in `accent` on the hairline.
 */
export function Tab({ className, ...props }: TabProps) {
  return (
    <Primitive.Trigger
      {...props}
      className={cn(
        "relative inline-flex min-h-min cursor-pointer items-center bg-transparent px-1",
        "font-body text-input-text whitespace-nowrap text-muted hover:text-accent",
        "aria-selected:text-ink aria-selected:hover:text-ink",
        "aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:-bottom-px",
        "aria-selected:after:h-tab-indicator aria-selected:after:bg-accent",
        "focus-visible:-outline-offset-2 pointer-coarse:min-h-touch",
        className,
      )}
    />
  );
}

export type TabPanelProps = ComponentPropsWithRef<typeof Primitive.Content>;

/** The content of one tab, shown while its tab is open. */
export function TabPanel(props: TabPanelProps) {
  return <Primitive.Content {...props} />;
}
