import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { type ChartSeries, styledSeries } from "./series.ts";

export interface ChartLegendProps extends Omit<
  ComponentPropsWithRef<"ul">,
  "children"
> {
  /** The same list the chart gets, so that the colours agree. */
  series: ChartSeries[];
}

/** What each colour in a chart means. Put it on the right of the card's header. */
export function ChartLegend({ series, className, ...props }: ChartLegendProps) {
  return (
    <ul
      className={cn(
        "flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs text-muted",
        className,
      )}
      {...props}
    >
      {styledSeries(series).map((s) => (
        <li key={s.key} className="inline-flex items-center gap-1.5">
          <ChartSwatch series={s} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

export function ChartSwatch({
  series,
}: {
  series: { color: string; forecast?: boolean };
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-legend-swatch shrink-0 rounded-xs",
        series.forecast && "border",
      )}
      style={
        series.forecast
          ? { borderColor: series.color }
          : { backgroundColor: series.color }
      }
    />
  );
}
