import type { ComponentPropsWithRef, ReactNode } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Checkbox } from "../Checkbox/Checkbox.tsx";
import { Text } from "../Text/Text.tsx";

export interface RecordListProps extends ComponentPropsWithRef<"ul"> {
  /** Names the list, such as "Invoices". */
  "aria-label": string;
}

/**
 * `.record-list`: an app's main collection on a phone (design system 1.10),
 * each record two lines on the table's row hairlines, in place of a table
 * that would scroll sideways. Use it below 600px and show the same records
 * as a table from tablet up; smaller tables inside a page stay tables.
 */
export function RecordList({ className, ...props }: RecordListProps) {
  return (
    <ul
      className={cn(
        "m-0 grid list-none border-t border-divider p-0",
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
  /** The key figure, on the right of the first line (`data-strong`). */
  figure?: ReactNode;
  /** What else identifies it, such as who and when: one muted line. */
  meta?: ReactNode;
  /** The status `Tag`, on the right of the second line. */
  status?: ReactNode;
  /** A `RecordSelect`, when records can be chosen. */
  select?: ReactNode;
  /** A chosen record: an `accent-100` fill, like a chosen table row. */
  selected?: boolean;
}

/**
 * `.record`: one record. Line one is its name and key figure, line two a
 * muted caption cut with an ellipsis and its status tag. The whole row opens
 * the record; the checkbox sits above the link and stays its own target.
 */
export function RecordListItem({
  title,
  figure,
  meta,
  status,
  select,
  selected = false,
  className,
  ...props
}: RecordListItemProps) {
  return (
    <li
      className={cn(
        "relative flex items-start gap-3 border-b border-ink/8 px-2 py-3",
        selected && "bg-accent-100",
        className,
      )}
      {...props}
    >
      {select}
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex items-baseline justify-between gap-3">
          {title}
          {figure !== undefined && (
            <Text as="span" variant="data-strong" className="whitespace-nowrap">
              {figure}
            </Text>
          )}
        </div>
        {(meta !== undefined || status !== undefined) && (
          <div className="flex items-center justify-between gap-3">
            <Text
              as="span"
              variant="caption"
              tone="muted"
              className="min-w-0 truncate"
            >
              {meta}
            </Text>
            {status}
          </div>
        )}
      </div>
    </li>
  );
}

export interface RecordLinkProps extends ComponentPropsWithRef<"a"> {
  /** Render your router's link (Next.js `Link`) as the child instead. */
  asChild?: boolean;
}

/**
 * `.record-link`: the record's name or ID (put an ID in `<code>`), linking to
 * its page. It covers the whole row, so a tap anywhere opens the record.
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
        "whitespace-nowrap after:absolute after:inset-0",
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
 * `.record-select`: a checkbox with no visible text, before the record. It
 * sits above the record's link, so it stays its own target (44px on touch).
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
        className="flex gap-0"
      >
        <span className="sr-only">{label}</span>
      </Checkbox>
    </span>
  );
}
