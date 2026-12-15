"use client";

import { Bar, type BarShapeProps, Rectangle } from "recharts";
import { component, radius, space } from "@rensaar/tokens";
import { type AxisChartProps, ChartFrame } from "../Chart/ChartFrame.tsx";
import { type ChartRow, styledSeries } from "../Chart/series.ts";
import { READABLE_WIDTH } from "../LineChart/LineChart.tsx";

export interface StackedBarChartProps extends Omit<
  AxisChartProps,
  "comparison"
> {
  /** The last row of the hint. Default "Total". */
  totalLabel?: string;
}

const px = (value: string): number => Number.parseFloat(value);
const BAR_RADIUS = px(radius["radius-xs"]);
const WIDEST_BAR = px(space["space-10"]);
const GAP = 1;
/** The part of its place a bar fills: the gap is on both sides. */
const FILLED = 1 - (2 * px(component["chart-bar-group-gap"])) / 100;

/**
 * Parts of a whole over time. Give it four series at most, and any more added
 * up as a fifth, "Other". The first is at the bottom. Put it in a card, as
 * `BarChart`.
 */
export function StackedBarChart({
  totalLabel = "Total",
  ...props
}: StackedBarChartProps) {
  const { data, series, hiddenSeries = [] } = props;
  const styled = styledSeries(series);
  const shown = styled.filter((s) => !hiddenSeries.includes(s.key));
  const topOf = (row: ChartRow) =>
    shown.findLast((s) => Number(row[s.key] ?? 0) > 0)?.key;
  return (
    <ChartFrame
      {...props}
      styled={styled}
      bars
      totalLabel={totalLabel}
      minWidth={`max(${READABLE_WIDTH}, calc(var(--rw-control-xs) * ${String(
        data.length / FILLED,
      )} + var(--rw-space-12)))`}
      marks={shown.map((s) => (
        <Bar
          key={s.key}
          dataKey={s.key}
          stackId="all"
          fill={s.color}
          maxBarSize={WIDEST_BAR}
          isAnimationActive={false}
          shape={({ x, y, width, height, fill, payload }: BarShapeProps) => {
            const top = topOf(payload as ChartRow) === s.key;
            // The card shows through between two parts.
            const gap = top ? 0 : GAP;
            return (
              <Rectangle
                x={x}
                y={y + gap}
                width={width}
                height={Math.max(0, height - gap)}
                fill={fill}
                radius={top ? [BAR_RADIUS, BAR_RADIUS, 0, 0] : 0}
              />
            );
          }}
        />
      ))}
    />
  );
}
