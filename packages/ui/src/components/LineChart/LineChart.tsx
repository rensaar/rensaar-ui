"use client";

import { Area, Line, ReferenceLine } from "recharts";
import { component, space } from "@rensaar/tokens";
import { type AxisChartProps, ChartFrame } from "../Chart/ChartFrame.tsx";
import { SLATE, styledSeries } from "../Chart/series.ts";

export interface LineChartProps extends AxisChartProps {
  /** Fills the space under the first series. Use it when its total matters. */
  area?: boolean;
  /** A level to reach or stay under, as a dashed line with a short name. */
  reference?: { value: number; label: string };
}

const LABEL_GAP = Number.parseFloat(space["space-1"]);
/** Narrower than this, and the names run into each other: the plot scrolls instead. */
export const READABLE_WIDTH = "calc(var(--rw-chart-min-height) * 2.5)";

/**
 * Change over time. Put it in a card, with the unit in the card's description
 * and a `ChartLegend` in its header. Screen readers get the same numbers as a
 * table.
 */
export function LineChart({
  area = false,
  reference,
  ...props
}: LineChartProps) {
  const { series, hiddenSeries = [] } = props;
  const styled = styledSeries(series);
  const shown = styled.filter((s) => !hiddenSeries.includes(s.key));
  const main = styled.find((s) => !s.forecast);
  return (
    <ChartFrame
      {...props}
      styled={styled}
      dots
      minWidth={READABLE_WIDTH}
      marks={
        <>
          {area && main && shown.includes(main) ? (
            <Area
              dataKey={main.key}
              type="linear"
              stroke="none"
              fill={main.color}
              fillOpacity="var(--rw-opacity-chart-area)"
              activeDot={false}
              isAnimationActive={false}
            />
          ) : null}
          {reference ? (
            <ReferenceLine
              y={reference.value}
              ifOverflow="extendDomain"
              stroke={SLATE}
              strokeWidth="var(--rw-chart-outline-weight)"
              strokeDasharray={component["chart-dash-line"]}
              label={({ viewBox }: { viewBox?: object }) => {
                const line = viewBox as { x: number; y: number; width: number };
                return (
                  <text
                    x={line.x + line.width - LABEL_GAP}
                    y={line.y - LABEL_GAP}
                    textAnchor="end"
                    fill="var(--rw-color-text-muted)"
                    fontSize="var(--rw-font-size-2xs)"
                  >
                    {reference.label}
                  </text>
                );
              }}
            />
          ) : null}
          {/* The first series is drawn last, over the others. */}
          {[...shown].reverse().map((s) => (
            <Line
              key={s.key}
              dataKey={s.key}
              type="linear"
              stroke={s.color}
              strokeWidth="var(--rw-chart-line-weight)"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray={
                s.forecast ? component["chart-dash-line"] : undefined
              }
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          ))}
        </>
      }
    />
  );
}
