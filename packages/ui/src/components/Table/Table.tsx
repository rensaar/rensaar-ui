import type { ComponentPropsWithRef, ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button, type ButtonProps } from "../Button/Button.tsx";
import { Checkbox } from "../Checkbox/Checkbox.tsx";
import { Icon } from "../Icon/Icon.tsx";

export interface TableWrapProps extends ComponentPropsWithRef<"div"> {
  /** Names the scroll area for screen readers, e.g. the table's subject. */
  label: string;
  /**
   * `.table-wrap.is-sticky`: keep the header in view while a long table
   * scrolls. Give the wrap a height (e.g. `max-h-…` or `h-…`).
   */
  sticky?: boolean;
}

/**
 * `.table-wrap`: lets a wide table scroll sideways rather than squeeze its
 * columns. It can take focus, so keyboard users can scroll it too. With
 * `sticky` it scrolls both ways and the header stays on `bg` with its
 * `divider` rule as the rows pass beneath.
 */
export function TableWrap({
  label,
  sticky = false,
  className,
  ...props
}: TableWrapProps) {
  return (
    // A focusable, named region is how keyboard users reach a scroll area.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "w-full overflow-x-auto *:min-w-table-min-width",
        sticky && [
          "overflow-y-auto",
          // Separate borders, so the header keeps its rule while it sticks.
          "*:border-separate *:border-spacing-0",
          "[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-1 [&_thead_th]:bg-bg",
        ],
        className,
      )}
      {...props}
    />
  );
}

/** `.table`: a data table in `input-text` (14px), full width. */
export function Table({ className, ...props }: ComponentPropsWithRef<"table">) {
  return (
    <table
      className={cn(
        "w-full border-collapse font-body text-input-text text-ink",
        className,
      )}
      {...props}
    />
  );
}

export function TableHead(props: ComponentPropsWithRef<"thead">) {
  return <thead {...props} />;
}

/** Rows take a 4% ink tint on hover. */
export function TableBody({
  className,
  ...props
}: ComponentPropsWithRef<"tbody">) {
  return (
    <tbody className={cn("[&>tr:hover]:bg-ink/4", className)} {...props} />
  );
}

export interface TableRowProps extends ComponentPropsWithRef<"tr"> {
  /** A chosen row: `aria-selected` and an `accent-100` fill. */
  selected?: boolean;
}

/** A row. A selected one fills `accent-100`, on hover too. */
export function TableRow({ selected, className, ...props }: TableRowProps) {
  return (
    <tr
      aria-selected={selected}
      className={cn(
        "aria-selected:bg-accent-100 aria-selected:hover:bg-accent-100",
        className,
      )}
      {...props}
    />
  );
}

export interface TableHeaderCellProps extends ComponentPropsWithRef<"th"> {
  /** Right-align it over a column of figures. */
  numeric?: boolean;
}

/** A header cell: `table-head` (uppercase 11px) in `text-muted` over a `divider` rule. */
export function TableHeaderCell({
  numeric = false,
  scope = "col",
  className,
  ...props
}: TableHeaderCellProps) {
  return (
    <th
      scope={scope}
      className={cn(
        "border-b border-divider p-2 text-left align-bottom font-body text-table-head font-normal text-muted uppercase",
        numeric && "text-right",
        className,
      )}
      {...props}
    />
  );
}

export interface TableCellProps extends ComponentPropsWithRef<"td"> {
  /** A figure: Barlow Semi Condensed (`data`), tabular numerals, right-aligned. */
  numeric?: boolean;
}

/** A cell, over a whisper-thin rule (ink at 8%). */
export function TableCell({
  numeric = false,
  className,
  ...props
}: TableCellProps) {
  return (
    <td
      className={cn(
        "border-b border-ink/8 p-2",
        numeric && "text-right font-dense text-data tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

/** `td.num.dense`: shorthand for `<TableCell numeric>`. */
export function NumCell(props: Omit<TableCellProps, "numeric">) {
  return <TableCell numeric {...props} />;
}

export type SortDirection = "ascending" | "descending" | "none";

const SORT_ICON = {
  none: ArrowUpDown,
  ascending: ArrowUp,
  descending: ArrowDown,
} as const;

export interface TableSortHeaderProps extends Omit<
  ComponentPropsWithRef<"th">,
  "onClick"
> {
  /** How the table is sorted by this column now. */
  sort: SortDirection;
  /** Called when someone asks to sort by this column. You choose the next direction. */
  onSort: () => void;
  /** Right-align it over a column of figures. */
  numeric?: boolean;
}

/**
 * `th[aria-sort]` + `.sort`: a header cell people sort by. A button in the
 * header style with a 13px Lucide arrow (`arrow-up-down` unsorted); it turns
 * `accent` on hover, and the sorted column's name turns ink with an `accent`
 * arrow. Sort one column at a time.
 */
export function TableSortHeader({
  sort,
  onSort,
  numeric = false,
  scope = "col",
  className,
  children,
  ...props
}: TableSortHeaderProps) {
  const sorted = sort !== "none";
  return (
    <th
      scope={scope}
      aria-sort={sort}
      className={cn(
        "border-b border-divider p-0 align-bottom font-body text-table-head font-normal uppercase",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          "flex w-full cursor-pointer items-center gap-1 border-0 bg-transparent p-2 uppercase hover:text-accent focus-visible:-outline-offset-2 pointer-coarse:min-h-touch",
          numeric ? "justify-end text-right" : "text-left",
          sorted ? "text-ink" : "text-muted",
        )}
      >
        {children}
        <Icon
          icon={SORT_ICON[sort]}
          size="meta"
          className={sorted ? "text-accent" : undefined}
        />
      </button>
    </th>
  );
}

export interface TableSelectCellProps extends Omit<
  ComponentPropsWithRef<"td">,
  "onChange"
> {
  /** Names the checkbox: "Select block E-04", or "Select all blocks" in the header. */
  label: string;
  checked: boolean;
  /** Some rows, not all: the header's dash. */
  indeterminate?: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** The header's select-all cell: renders a `th`. */
  header?: boolean;
}

/**
 * `.select-cell`: the narrow first column of a table people choose rows in,
 * holding a checkbox with no visible text. In the header it selects all and
 * shows a dash when some rows are chosen.
 */
export function TableSelectCell({
  label,
  checked,
  indeterminate = false,
  onCheckedChange,
  header = false,
  className,
  ...props
}: TableSelectCellProps) {
  const Cell = header ? "th" : "td";
  return (
    <Cell
      scope={header ? "col" : undefined}
      className={cn(
        "w-px p-2 pr-0",
        header
          ? "border-b border-divider align-bottom"
          : "border-b border-ink/8 align-middle",
        className,
      )}
      {...props}
    >
      <Checkbox
        checked={checked}
        indeterminate={indeterminate}
        onCheckedChange={onCheckedChange}
        // A block, so the box sits on the row's middle, not its baseline.
        className="flex gap-0"
      >
        <span className="sr-only">{label}</span>
      </Checkbox>
    </Cell>
  );
}

export interface BulkBarProps extends ComponentPropsWithRef<"div"> {
  /** How many rows are chosen. */
  count: number;
  /** What the count says. Default "{count} selected". */
  countLabel?: ReactNode;
  /** Clears the selection. */
  onClear: () => void;
  /** The clear button's name. Default "Clear selection". */
  clearLabel?: string;
  /** Names the bar for screen readers. Default "Bulk actions". */
  "aria-label"?: string;
}

/**
 * `.bulk-bar`: while rows are chosen it replaces the table's toolbar. The
 * one deep steel field in an app: `accent-900` with type reversed to `bg`
 * (it reverses in dark, like every ramp step). It says how many are chosen
 * and holds the actions that apply to every one of them, as `BulkBarAction`s,
 * then a clear button. Confirm a destructive action in a Dialog that says
 * how many rows it affects.
 */
export function BulkBar({
  count,
  countLabel,
  onClear,
  clearLabel = "Clear selection",
  "aria-label": label = "Bulk actions",
  className,
  children,
  ...props
}: BulkBarProps) {
  return (
    <div
      role="region"
      aria-label={label}
      className={cn(
        "flex flex-wrap items-center gap-1 bg-accent-900 p-1 pl-3 font-body text-input-text text-bg",
        className,
      )}
      {...props}
    >
      <span aria-live="polite" className="mr-auto font-dense tabular-nums">
        {countLabel ?? `${String(count)} selected`}
      </span>
      {children}
      <BulkBarAction size="icon" aria-label={clearLabel} onClick={onClear}>
        <Icon icon={X} size="iconButton" />
      </BulkBarAction>
    </div>
  );
}

export type BulkBarActionProps = Omit<ButtonProps, "variant">;

/**
 * An action in the bulk bar: a ghost button reversed onto the deep steel,
 * `bg` text with a 12% `bg` tint on hover (20% pressed) and a `bg` focus
 * ring. Put a 14px icon before the words.
 */
export function BulkBarAction({ className, ...props }: BulkBarActionProps) {
  return (
    <Button
      variant="ghost"
      className={cn(
        "text-bg hover:bg-bg/12 active:bg-bg/20 active:text-bg focus-visible:-outline-offset-4 focus-visible:outline-bg",
        className,
      )}
      {...props}
    />
  );
}
