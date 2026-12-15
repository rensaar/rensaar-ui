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
 * The row of tabs, at the top of the content they switch: five at most. It
 * scrolls sideways when it is wider than the screen. Give it an
 * `aria-label`. Arrow keys move between tabs.
 */
export function TabList({ className, ...props }: TabListProps) {
  return (
    <Primitive.List
      {...props}
      className={cn(
        "flex gap-5 overflow-x-auto scrollbar-none border-b border-default font-sans",
        className,
      )}
    />
  );
}

export type TabProps = ComponentPropsWithRef<typeof Primitive.Trigger>;

/** One tab. A number beside its name goes in a `Count`. */
export function Tab({ className, ...props }: TabProps) {
  return (
    <Primitive.Trigger
      {...props}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 pt-2 pb-2.5",
        "text-md font-medium whitespace-nowrap text-muted hover:text-strong aria-selected:text-strong",
        "aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:bottom-0",
        "aria-selected:after:h-tab-indicator aria-selected:after:rounded-full aria-selected:after:bg-brand",
        "focus-visible:focus-inside disabled:cursor-not-allowed disabled:text-disabled pointer-coarse:min-h-touch",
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
