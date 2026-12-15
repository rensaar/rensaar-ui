"use client";

import type { ComponentPropsWithRef } from "react";
import {
  Bar,
  CartesianGrid,
  BarChart as Plot,
  Tooltip,
  XAxis,
  YAxis,
  useActiveTooltipDataPoints,
  useIsTooltipActive,
} from "recharts";
import { radius } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { ChartSwatch } from "./ChartLegend.tsx";
import { type ChartSeries, styledSeries } from "./series.ts";

/** One row per group of bars: `{ month: "Jan", actual: 6480 }`. */
export type ChartRow = Record<string, string | number | null | undefined>;

export interface BarChartProps extends Omit<
  ComponentPropsWithRef<"figure">,
  "children"
> {
  /** What the chart shows, for screen readers: "Energy yield, MWh per month". */
  "aria-label": string;
  data: ChartRow[];
  /** The key of each row's name, such as "month". */
  category: string;
  /** What the rows are, for the table screen readers get: "Month". */
  categoryLabel: string;
  /** Up to four, side by side, and a forecast. */
  series: ChartSeries[];
  /** A value in the hint and the table. Default: grouped digits. */
  format?: (value: number) => string;
  /** A value on the axis, short: "6k". Default: the same, shortened. */
  formatTick?: (value: number) => string;
}

const defaultFormat = new Intl.NumberFormat("en-IN");
const defaultTick = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const BAR_RADIUS = Number.parseFloat(radius["radius-xs"]);
const AXIS_TEXT = {
  fill: "var(--rw-color-text-muted)",
  fontSize: "var(--rw-font-size-2xs)",
};

/**
 * Amounts by month, project or anything else with a name. Put it in a card,
 * with the unit in the card's description and a `ChartLegend` in its header.
 * Screen readers get the same numbers as a table.
 */
export function BarChart({
  data,
  category,
  categoryLabel,
  series,
  format = (value) => defaultFormat.format(value),
  formatTick = (value) => defaultTick.format(value).toLowerCase(),
  "aria-label": label,
  className,
  ...props
}: BarChartProps) {
  const styled = styledSeries(series);
  const first = styled.find((s) => !s.forecast)?.key;
  // They share a place only if no row has both: bars on top of each other
  // would add a target to what was reached.
  const inFirst = styled.filter((s) => s.forecast === true || s.key === first);
  const share = !data.some(
    (row) => inFirst.filter((s) => typeof row[s.key] === "number").length > 1,
  );
  const cell = (row: ChartRow, key: string): string => {
    const value = row[key];
    return typeof value === "number" ? format(value) : "–";
  };
  return (
    <figure
      className={cn("relative h-chart-min-height min-w-0 font-sans", className)}
      aria-label={label}
      {...props}
    >
      <table className="sr-only">
        <thead>
          <tr>
            <th scope="col">{categoryLabel}</th>
            {styled.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={String(row[category])}>
              <th scope="row">{row[category]}</th>
              {styled.map((s) => (
                <td key={s.key}>{cell(row, s.key)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Plot
        // Arrow keys move the hint from one group to the next.
        accessibilityLayer
        aria-label={label}
        responsive
        data={data}
        barCategoryGap="24%"
        barGap={2}
        margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        className="size-full *:focus-visible:focus-outline"
      >
        <CartesianGrid vertical={false} stroke="var(--rw-color-border)" />
        <XAxis
          dataKey={category}
          height={20}
          // On a narrow screen every second or third name, from the first.
          interval="equidistantPreserveStart"
          axisLine={false}
          tickLine={false}
          tick={AXIS_TEXT}
        />
        <YAxis
          width="auto"
          tickCount={4}
          axisLine={false}
          tickLine={false}
          tick={AXIS_TEXT}
          tickFormatter={formatTick}
        />
        <Tooltip
          cursor={{ fill: "var(--rw-color-state-hover)", stroke: "none" }}
          isAnimationActive={false}
          content={() => (
            <Hint category={category} series={styled} format={cell} />
          )}
        />
        {styled.map((s) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            // One place for the first series and its forecast.
            stackId={share && inFirst.includes(s) ? "first" : s.key}
            fill={s.forecast ? "none" : s.color}
            stroke={s.forecast ? s.color : undefined}
            strokeWidth={
              s.forecast ? "var(--rw-chart-outline-weight)" : undefined
            }
            strokeDasharray={s.forecast ? "3 2" : undefined}
            radius={[BAR_RADIUS, BAR_RADIUS, 0, 0]}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </figure>
  );
}

/** The group's numbers, on a small card over the chart. */
function Hint({
  category,
  series,
  format,
}: {
  category: string;
  series: ReturnType<typeof styledSeries>;
  format: (row: ChartRow, key: string) => string;
}) {
  const active = useIsTooltipActive();
  const row = useActiveTooltipDataPoints<ChartRow>()?.[0];
  if (!active || !row) return null;
  return (
    <div className="grid gap-1 rounded-md border border-default bg-surface-overlay px-3 py-2 font-sans text-xs text-muted shadow-lg">
      <span className="font-medium text-strong">{row[category]}</span>
      {series.map((s) =>
        typeof row[s.key] === "number" ? (
          <span key={s.key} className="flex items-center gap-1.5">
            <ChartSwatch series={s} />
            {s.label}
            <span className="ml-auto pl-3 font-medium text-strong tabular-nums">
              {format(row, s.key)}
            </span>
          </span>
        ) : null,
      )}
    </div>
  );
}
