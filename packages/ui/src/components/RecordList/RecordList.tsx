import type { ComponentPropsWithRef, ReactNode } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Checkbox } from "../Checkbox/Checkbox.tsx";

export interface RecordListProps extends ComponentPropsWithRef<"ul"> {
  /** Names the list, such as "Invoices". */
  "aria-label": string;
}

/**
 * The phone form of an app's main collection: each row of the table becomes
 * a record of two lines, so nothing scrolls sideways. Show it below 600px
 * and the same records as a `Table` from there up.
 */
export function RecordList({ className, ...props }: RecordListProps) {
  return (
    <ul
      className={cn(
        "flex flex-col rounded-md border border-elevated bg-surface font-sans text-md shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

export interface RecordListItemProps extends Omit<
  ComponentPropsWithRef<"li">,
  "title"
> {
  /** The record's name or ID as a `RecordLink` to its page. */
  title: ReactNode;
  /** The status `Badge`, at the end of the first line. */
  status?: ReactNode;
  /**
   * What people scan for, on the second line: at most three short values,
   * such as a place, a key figure and a time.
   */
  meta?: readonly ReactNode[];
  /** A `RecordSelect`, when records can be chosen. */
  select?: ReactNode;
  /**
   * The record's actions, at its end: one small ghost icon `Button` that opens
   * a `Menu`, the same as in the table's row. Leave it out when it has none.
   */
  actions?: ReactNode;
  /** A chosen record, tinted like a chosen table row. */
  selected?: boolean;
}

/**
 * One record. The whole row opens it; the checkbox and the actions button sit
 * above the link and stay targets of their own.
 */
export function RecordListItem({
  title,
  status,
  meta,
  select,
  actions,
  selected = false,
  className,
  ...props
}: RecordListItemProps) {
  return (
    <li
      className={cn(
        "relative flex items-center gap-3 px-4 py-3 not-last:border-b not-last:border-default first:rounded-t-md-inner last:rounded-b-md-inner",
        selected ? "bg-brand-subtle" : "has-[a]:hover:bg-state-hover",
        className,
      )}
      {...props}
    >
      {select}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-start justify-between gap-3">
          <span className="min-w-0 truncate font-medium text-strong">
            {title}
          </span>
          {status}
        </div>
        {meta && meta.length > 0 ? (
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm leading-md text-muted tabular-nums">
            {meta.map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </div>
        ) : null}
      </div>
      {actions ? (
        <span className="relative z-1 -mr-2 flex flex-none">{actions}</span>
      ) : null}
    </li>
  );
}

export interface RecordLinkProps extends ComponentPropsWithRef<"a"> {
  /** Render your router's link (Next.js `Link`) as the child instead. */
  asChild?: boolean;
}

/**
 * The record's name, linking to its page. It covers the whole row, so a tap
 * anywhere opens the record.
 */
export function RecordLink({
  asChild = false,
  className,
  ...props
}: RecordLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      className={cn(
        "text-strong no-underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:focus-outline focus-visible:after:focus-inside",
        className,
      )}
      {...props}
    />
  );
}

export interface RecordSelectProps {
  /** Names the checkbox, such as "Select INV-2026-0142". */
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}

/**
 * A checkbox with no visible text, before the record. It sits above the
 * record's link, so it stays its own target (44px on touch).
 */
export function RecordSelect({
  label,
  checked,
  onCheckedChange,
  className,
}: RecordSelectProps) {
  return (
    <span className={cn("relative z-1 flex-none", className)}>
      <Checkbox
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="touch-area flex gap-0"
      >
        <span className="sr-only">{label}</span>
      </Checkbox>
    </span>
  );
}
