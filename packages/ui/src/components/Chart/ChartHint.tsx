import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { ChartSwatch } from "./ChartSwatch.tsx";

export interface ChartHintRow {
  label: string;
  /** Already formatted, with its unit: "9,600 MWh". */
  value: string;
  /** The series' colour, as a CSS colour: `var(--rw-color-chart-1)`. */
  color: string;
  /** For a forecast drawn as an outlined bar. */
  outlined?: boolean;
}

/** How the point compares, under the rows. */
export interface ChartComparison {
  /** Which way the arrow points. */
  direction: "up" | "down";
  /** "6.7% above forecast". */
  label: string;
  /** Whether it is good news, which sets the colour. Default: up is good. */
  good?: boolean;
}

export interface ChartHintProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title" | "children"
> {
  /** The point: "Apr 2026". */
  title: ReactNode;
  rows: ChartHintRow[];
  /** The sum, under a line: for a stacked chart. */
  total?: { label: string; value: string };
  comparison?: ChartComparison | null;
  /** Default "+<count> more", in place of the rows after the fifth. */
  moreLabel?: (count: number) => string;
}

const MOST_ROWS = 6;

/**
 * The exact numbers at one point of a chart. The charts show it themselves.
 * Use it for a chart or a map of your own, and put it in a `role="status"`
 * box that stays on the page, so that it is read out when the point changes.
 */
export function ChartHint({
  title,
  rows,
  total,
  comparison,
  moreLabel = (count) => `+${String(count)} more`,
  className,
  ...props
}: ChartHintProps) {
  const shown = rows.length > MOST_ROWS ? rows.slice(0, MOST_ROWS - 1) : rows;
  const good = comparison?.good ?? comparison?.direction === "up";
  return (
    <div
      className={cn(
        "pointer-events-none w-max max-w-full min-w-chart-hint-min-width rounded-md border border-elevated bg-surface-overlay px-3 py-2 font-sans text-sm text-muted shadow-lg",
        className,
      )}
      {...props}
    >
      <p className="mb-1.5 font-semibold text-strong">{title}</p>
      <ul className="flex flex-col gap-1">
        {shown.map((r) => (
          <li key={r.label} className="flex items-center gap-2 leading-sm">
            <ChartSwatch color={r.color} outlined={r.outlined} />
            <span className="truncate">{r.label}</span> <Value>{r.value}</Value>
          </li>
        ))}
        {shown.length < rows.length ? (
          <li className="leading-sm">
            {moreLabel(rows.length - shown.length)}
          </li>
        ) : null}
      </ul>
      {total ? (
        <p className="mt-2 flex items-center border-t border-default pt-2 leading-sm">
          {total.label} <Value>{total.value}</Value>
        </p>
      ) : null}
      {comparison ? (
        <p
          className={cn(
            "text-xs",
            good ? "text-success-text" : "text-danger-text",
          )}
        >
          <span aria-hidden="true">
            {comparison.direction === "up" ? "▲" : "▼"}
          </span>{" "}
          {comparison.label}
        </p>
      ) : null}
    </div>
  );
}

function Value({ children }: { children: string }) {
  return (
    <span className="ml-auto pl-4 font-medium whitespace-nowrap text-strong tabular-nums">
      {children}
    </span>
  );
}
