import type { ComponentPropsWithRef, ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button, type ButtonProps } from "../Button/Button.tsx";
import { Checkbox } from "../Checkbox/Checkbox.tsx";
import { Icon } from "../Icon/Icon.tsx";

export interface TableWrapProps extends ComponentPropsWithRef<"div"> {
  /** Names the scroll area for screen readers, e.g. the table's subject. */
  label: string;
  /** Search, filters and other controls above the table. */
  toolbar?: ReactNode;
  /** The `Pagination` below it. */
  footer?: ReactNode;
  /** No frame of its own, for a table inside a `Card`. */
  plain?: boolean;
}

/**
 * The frame around a `Table`: a toolbar, the table and a footer. A wide
 * table scrolls sideways rather than squeeze its columns, and the scroll area
 * can take focus, so keyboard users can scroll it too. Give the wrap a
 * height (`max-h-…`) and the rows scroll under the header.
 */
export function TableWrap({
  label,
  toolbar,
  footer,
  plain = false,
  className,
  children,
  ...props
}: TableWrapProps) {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col font-sans",
        !plain && "rounded-md border border-default bg-surface shadow-xs",
        className,
      )}
      {...props}
    >
      {toolbar ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-default px-4 py-3">
          {toolbar}
        </div>
      ) : null}
      {/* A focusable, named region is how keyboard users reach a scroll area. */}
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn(
          "isolate min-h-0 overflow-auto [&>table]:min-w-table-min-width focus-visible:focus-inside",
          !plain && "first:rounded-t-md-inner last:rounded-b-md-inner",
        )}
      >
        {children}
      </div>
      {footer ? (
        <div className="border-t border-default px-4 py-3">{footer}</div>
      ) : null}
    </div>
  );
}

export interface TableProps extends ComponentPropsWithRef<"table"> {
  /** Shorter rows, for dense data. */
  compact?: boolean;
}

/** The table itself: a header row and rows of one object each. */
export function Table({ compact = false, className, ...props }: TableProps) {
  return (
    <table
      data-compact={compact ? "" : undefined}
      className={cn(
        // Separate borders, so the header keeps its line while it sticks.
        "group/table w-full border-separate border-spacing-0 text-md text-default",
        className,
      )}
      {...props}
    />
  );
}

export function TableHead(props: ComponentPropsWithRef<"thead">) {
  return <thead {...props} />;
}

export function TableBody({
  className,
  ...props
}: ComponentPropsWithRef<"tbody">) {
  return (
    <tbody
      className={cn(
        "[&>tr:hover]:bg-subtle [&>tr:last-child>*]:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

export interface TableRowProps extends ComponentPropsWithRef<"tr"> {
  /** A chosen row: `aria-selected`, and tinted. */
  selected?: boolean;
}

/** A row. A selected one keeps its tint on hover. */
export function TableRow({ selected, className, ...props }: TableRowProps) {
  return (
    <tr
      aria-selected={selected}
      className={cn(
        "aria-selected:bg-brand-subtle aria-selected:hover:bg-brand-subtle",
        className,
      )}
      {...props}
    />
  );
}

const headClasses =
  "sticky top-0 z-1 border-b border-default bg-subtle text-left text-table-head whitespace-nowrap text-muted";

export interface TableHeaderCellProps extends ComponentPropsWithRef<"th"> {
  /** Right-align it over a column of figures. */
  numeric?: boolean;
}

/** A column's name, in sentence case. It stays in view as rows scroll. */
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
        headClasses,
        "px-4 py-2",
        numeric && "text-right",
        className,
      )}
      {...props}
    />
  );
}

const cellClasses =
  "h-table-row-height border-b border-default px-4 py-2 group-data-compact/table:h-table-row-height-compact group-data-compact/table:py-1";

export interface TableCellProps extends ComponentPropsWithRef<"td"> {
  /** A figure: tabular numerals, right-aligned, with its unit ("50.04 MWp"). */
  numeric?: boolean;
  /** The row's name: the first column. */
  main?: boolean;
  /** A second line under the name. */
  sub?: ReactNode;
  /** The last column, holding one ghost icon button that opens a `Menu`. */
  actions?: boolean;
}

/** A cell. Its text stays on one line; the table scrolls sideways instead. */
export function TableCell({
  numeric = false,
  main = false,
  sub,
  actions = false,
  className,
  children,
  ...props
}: TableCellProps) {
  return (
    <td
      className={cn(
        cellClasses,
        "whitespace-nowrap",
        numeric && "text-right tabular-nums",
        main && "font-medium text-strong",
        actions && "w-table-cell-actions text-right",
        className,
      )}
      {...props}
    >
      {children}
      {sub === undefined ? null : (
        <span className="block text-sm leading-md font-regular text-muted">
          {sub}
        </span>
      )}
    </td>
  );
}

/** Shorthand for `<TableCell numeric>`. */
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

/** A column's name that sorts by it. Sort one column at a time. */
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
      className={cn(headClasses, "p-0", className)}
      {...props}
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          "flex w-full cursor-pointer items-center gap-1 px-4 py-2 hover:text-strong focus-visible:focus-inside pointer-coarse:min-h-touch",
          numeric && "justify-end",
          sorted && "text-strong",
        )}
      >
        {children}
        <Icon icon={SORT_ICON[sort]} size="xs" />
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
 * The narrow first column of a table people choose rows in, holding a
 * checkbox with no visible text. In the header it selects all, and shows a
 * dash when some rows are chosen.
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
        header ? cn(headClasses, "px-4 py-2") : cellClasses,
        "w-table-cell-check pr-0",
        className,
      )}
      {...props}
    >
      <Checkbox
        checked={checked}
        indeterminate={indeterminate}
        onCheckedChange={onCheckedChange}
        // A block, so the box sits on the row's middle, not its baseline.
        className="touch-area flex gap-0 *:mt-0"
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
 * The bar that floats at the foot of the screen while rows are chosen: how
 * many, the actions that apply to every one of them as `BulkBarAction`s, and
 * a clear button. It sticks to the bottom of the page when it comes after
 * the table. Give it at most three actions, the primary one last, and put the
 * rest in a "More" menu. Below 600px the actions go on a second row. Confirm a
 * destructive action in a Dialog that says how many rows it affects.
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
        "sticky bottom-4 z-sticky mx-auto flex w-full max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-md bg-surface-inverse py-1.5 pr-1.5 pl-4 font-sans text-sm text-on-inverse shadow-lg *:focus-on-inverse tablet:w-fit tablet:gap-y-2",
        // On a phone the count and the clear button, first and last, keep the
        // first row. The line break after them puts the actions on the second.
        "max-tablet:after:order-1 max-tablet:after:basis-full max-tablet:*:not-first:not-last:order-2 max-tablet:*:not-first:not-last:flex-1 max-tablet:*:first:flex-auto max-tablet:*:last:order-1",
        "animate-toast motion-reduce:animate-fade",
        className,
      )}
      {...props}
    >
      <span aria-live="polite" className="tabular-nums">
        {countLabel ?? (
          <>
            <strong className="font-semibold">{count}</strong> selected
          </>
        )}
      </span>
      <span
        aria-hidden="true"
        className="mx-1 hidden h-icon-lg w-px bg-inverse-divider tablet:block"
      />
      {children}
      <BulkBarAction iconOnly aria-label={clearLabel} onClick={onClear}>
        <Icon icon={X} />
      </BulkBarAction>
    </div>
  );
}

export type BulkBarActionProps = Omit<ButtonProps, "variant" | "size">;

/** An action in the bulk bar. Put an icon before the words. */
export function BulkBarAction({ className, ...props }: BulkBarActionProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "text-on-inverse hover:bg-inverse-hover hover:text-on-inverse active:bg-inverse-hover",
        className,
      )}
      {...props}
    />
  );
}
