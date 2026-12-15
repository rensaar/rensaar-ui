"use client";

import { Bar } from "recharts";
import { component, radius } from "@rensaar/tokens";
import { type AxisChartProps, ChartFrame } from "../Chart/ChartFrame.tsx";
import { styledSeries } from "../Chart/series.ts";

/** Up to four series, side by side, and a forecast. */
export type BarChartProps = AxisChartProps;

const BAR_RADIUS = Number.parseFloat(radius["radius-xs"]);

/**
 * Amounts by month, project or anything else with a name. Put it in a card,
 * with the unit in the card's description and a `ChartLegend` in its header.
 * Screen readers get the same numbers as a table.
 */
export function BarChart(props: BarChartProps) {
  const { data, series, hiddenSeries = [] } = props;
  const styled = styledSeries(series);
  const first = styled.find((s) => !s.forecast)?.key;
  // They share a place only if no row has both: bars on top of each other
  // would add a target to what was reached.
  const inFirst = styled.filter((s) => s.forecast === true || s.key === first);
  const share = !data.some(
    (row) => inFirst.filter((s) => typeof row[s.key] === "number").length > 1,
  );
  return (
    <ChartFrame
      {...props}
      styled={styled}
      outlined
      bars
      tickCount={4}
      marks={styled
        .filter((s) => !hiddenSeries.includes(s.key))
        .map((s) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            // One place for the first series and its forecast.
            stackId={share && inFirst.includes(s) ? "first" : s.key}
            fill={s.forecast ? "none" : s.color}
            stroke={s.forecast ? s.color : undefined}
            strokeWidth={
              s.forecast ? "var(--rw-chart-outline-weight)" : undefined
            }
            strokeDasharray={
              s.forecast ? component["chart-dash-forecast"] : undefined
            }
            radius={[BAR_RADIUS, BAR_RADIUS, 0, 0]}
            isAnimationActive={false}
          />
        ))}
    />
  );
}
