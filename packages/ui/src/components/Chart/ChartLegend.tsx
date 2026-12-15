import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { ChartSwatch } from "./ChartSwatch.tsx";
import { type ChartSeries, styledSeries } from "./series.ts";

export interface ChartLegendProps extends Omit<
  ComponentPropsWithRef<"ul">,
  "children"
> {
  /** The same list the chart gets, so that the colours agree. */
  series: ChartSeries[];
  /** What it belongs to: a line chart draws a forecast dashed, not outlined. Default `bar`. */
  chart?: "bar" | "line";
  /** The keys of the series that are switched off. Give the chart the same list. */
  hiddenSeries?: readonly string[];
  /** Makes each name a button that shows or hides its series. One always stays on. */
  onHiddenSeriesChange?: (hiddenSeries: string[]) => void;
  /** The list's name for screen readers. Default "Series". */
  "aria-label"?: string;
}

/** What each colour in a chart means. Put it on the right of the card's header. */
export function ChartLegend({
  series,
  chart = "bar",
  hiddenSeries = [],
  onHiddenSeriesChange,
  "aria-label": label = "Series",
  className,
  ...props
}: ChartLegendProps) {
  const visible = series.filter((s) => !hiddenSeries.includes(s.key));
  return (
    <ul
      aria-label={label}
      className={cn(
        "flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs text-muted",
        className,
      )}
      {...props}
    >
      {styledSeries(series).map((s) => {
        const on = !hiddenSeries.includes(s.key);
        const last = on && visible.length === 1;
        const name = (
          <>
            <ChartSwatch
              color={s.color}
              outlined={s.forecast === true && chart === "bar"}
              className={on ? undefined : "opacity-disabled"}
            />
            {s.label}
          </>
        );
        return (
          <li key={s.key} className="inline-flex items-center gap-1.5">
            {onHiddenSeriesChange ? (
              <button
                type="button"
                aria-pressed={on}
                aria-disabled={last || undefined}
                onClick={() => {
                  if (last) return;
                  onHiddenSeriesChange(
                    on
                      ? [...hiddenSeries, s.key]
                      : hiddenSeries.filter((key) => key !== s.key),
                  );
                }}
                className={cn(
                  "inline-flex min-h-control-xs cursor-pointer items-center gap-1.5 rounded-xs aria-disabled:cursor-default pointer-coarse:min-h-touch",
                  on ? undefined : "line-through",
                )}
              >
                {name}
              </button>
            ) : (
              name
            )}
          </li>
        );
      })}
    </ul>
  );
}
