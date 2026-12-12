import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface TableWrapProps extends ComponentPropsWithRef<"div"> {
  /** Names the scroll area for screen readers, e.g. the table's subject. */
  label: string;
}

/**
 * `.table-wrap`: lets a wide table scroll sideways rather than squeeze its
 * columns. It can take focus, so keyboard users can scroll it too.
 */
export function TableWrap({ label, className, ...props }: TableWrapProps) {
  return (
    // A focusable, named region is how keyboard users reach a scroll area.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "w-full overflow-x-auto *:min-w-table-min-width",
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

export function TableRow(props: ComponentPropsWithRef<"tr">) {
  return <tr {...props} />;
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
