"use client";

import {
  type ComponentPropsWithRef,
  type PointerEvent,
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  CartesianGrid,
  ComposedChart,
  XAxis,
  YAxis,
  ZIndexLayer,
  usePlotArea,
  useYAxisScale,
} from "recharts";
import { component, radius } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { type ChartComparison, ChartHint } from "./ChartHint.tsx";
import { placeHint } from "./place-hint.ts";
import {
  type ChartRow,
  type ChartSeries,
  type StyledSeries,
  defaultFormat,
  defaultTick,
} from "./series.ts";
import { useActivePoint } from "./use-active-point.ts";

/** What every chart with axes takes. */
export interface AxisChartProps extends Omit<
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
  series: ChartSeries[];
  /** The keys of the series that are switched off, as `ChartLegend` gives them. */
  hiddenSeries?: readonly string[];
  /** A value in the hint and the table, with its unit: "9,600 MWh". Default: grouped digits. */
  format?: (value: number) => string;
  /** A value on the axis, short: "6k". Default: the same, shortened. */
  formatTick?: (value: number) => string;
  /** The hint's title for a row: "Apr 2026". Default: its name. */
  formatTitle?: (row: ChartRow) => string;
  /** How a row compares, under its numbers: "6.7% above forecast". */
  comparison?: (row: ChartRow) => ChartComparison | null;
  /** After the chart's name, for screen readers. Default "Use the arrow keys to move along it." */
  instructions?: string;
}

const AXIS_TEXT = {
  fill: "var(--rw-color-text-muted)",
  fontSize: "var(--rw-font-size-2xs)",
};
const px = (value: string): number => Number.parseFloat(value);
/** The band behind the point is under every mark, the point's own marks over them. */
const BAND_LAYER = 50;
const POINT_LAYER = 1100;

interface ChartFrameProps extends AxisChartProps {
  /** Every series, with its colour. */
  styled: StyledSeries[];
  /** The bars or lines, as Recharts parts. */
  marks: ReactNode;
  /** Whether a forecast is an outlined bar. */
  outlined?: boolean;
  /** Bars fill their band, so the hint keeps clear of all of it. */
  bars?: boolean;
  /** Stacked: the hint reads from the top down and ends with the sum. */
  totalLabel?: string;
  /** Draws a line and a dot on each series at the point. */
  dots?: boolean;
  tickCount?: number;
  /** Below this width the plot scrolls sideways. */
  minWidth?: string;
}

/** The axes, grid, hint, keys and table that the bar and line charts share. */
export function ChartFrame({
  data,
  category,
  categoryLabel,
  series: _series,
  styled,
  hiddenSeries = [],
  format = defaultFormat,
  formatTick = defaultTick,
  formatTitle = (row) => String(row[category] ?? ""),
  comparison,
  instructions = "Use the arrow keys to move along it.",
  marks,
  outlined = false,
  bars = false,
  totalLabel,
  dots = false,
  tickCount = 5,
  minWidth,
  "aria-label": label,
  className,
  ...props
}: ChartFrameProps) {
  const point = useActivePoint<HTMLDivElement>(data.length);
  const [status, setStatus] = useState<HTMLDivElement | null>(null);
  const { active } = point;
  const row = active === null ? undefined : data[active];
  const shown = styled.filter((s) => !hiddenSeries.includes(s.key));
  const present = row ? shown.filter((s) => Number.isFinite(row[s.key])) : [];
  const values = present.map((s) => Number(row?.[s.key]));
  const sum = values.reduce((a, b) => a + b, 0);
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
          {data.map((r) => (
            <tr key={String(r[category])}>
              <th scope="row">{r[category]}</th>
              {styled.map((s) => {
                const value = r[s.key];
                return (
                  <td key={s.key}>
                    {typeof value === "number" && Number.isFinite(value)
                      ? format(value)
                      : "–"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div
        ref={point.ref}
        aria-label={`${label}. ${instructions}`}
        {...point.plotProps}
        className="size-full overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-xs"
      >
        {/* The table has the numbers, and the hint reads out the point. */}
        <div aria-hidden="true" className="h-full" style={{ minWidth }}>
          <ComposedChart
            responsive
            accessibilityLayer={false}
            data={data}
            barCategoryGap={component["chart-bar-group-gap"]}
            barGap={px(component["chart-bar-gap"])}
            margin={{
              top: px(component["chart-plot-top"]),
              right: 0,
              bottom: 0,
              left: 0,
            }}
            className="size-full"
          >
            <CartesianGrid vertical={false} stroke="var(--rw-color-border)" />
            <XAxis
              dataKey={category}
              scale="band"
              height={px(component["chart-axis-label-height"])}
              // On a narrow screen every second or third name, from the first.
              interval="equidistantPreserveStart"
              axisLine={false}
              tickLine={false}
              tick={AXIS_TEXT}
            />
            <YAxis
              width="auto"
              tickCount={tickCount}
              axisLine={false}
              tickLine={false}
              tick={AXIS_TEXT}
              tickFormatter={formatTick}
            />
            {marks}
            <PointLayer
              count={data.length}
              active={active}
              onPoint={point.setActive}
              marks={
                dots
                  ? present.map((s, i) => ({
                      key: s.key,
                      color: s.color,
                      value: values[i] ?? 0,
                      main: s === shown.find((x) => !x.forecast),
                    }))
                  : []
              }
              cursor={dots}
            />
            {row && status ? (
              <HintLayer
                status={status}
                scroller={point.ref}
                index={active ?? 0}
                count={data.length}
                bars={bars}
                top={totalLabel ? sum : Math.max(0, ...values)}
              >
                <ChartHint
                  title={formatTitle(row)}
                  rows={(totalLabel ? [...present].reverse() : present).map(
                    (s) => ({
                      label: s.label,
                      value: format(Number(row[s.key])),
                      color: s.color,
                      outlined: outlined && s.forecast === true,
                    }),
                  )}
                  total={
                    totalLabel
                      ? { label: totalLabel, value: format(sum) }
                      : undefined
                  }
                  comparison={comparison?.(row)}
                />
              </HintLayer>
            ) : null}
          </ComposedChart>
        </div>
      </div>
      <div
        ref={setStatus}
        role="status"
        className="pointer-events-none absolute z-tooltip max-w-full"
      />
    </figure>
  );
}

/** The band, the line and the dots at the point, and what the pointer is over. */
function PointLayer({
  count,
  active,
  onPoint,
  marks,
  cursor,
}: {
  count: number;
  active: number | null;
  onPoint: (index: number) => void;
  marks: { key: string; color: string; value: number; main: boolean }[];
  cursor: boolean;
}) {
  const plot = usePlotArea();
  const y = useYAxisScale();
  if (!plot || !y || count === 0) return null;
  const band = plot.width / count;
  const at = (event: MouseEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const part = (event.clientX - box.left) / box.width;
    onPoint(Math.max(0, Math.min(Math.floor(part * count), count - 1)));
  };
  const x = plot.x + band * ((active ?? 0) + 0.5);
  return (
    <>
      <ZIndexLayer zIndex={BAND_LAYER}>
        {active === null ? null : (
          <rect
            data-chart-band=""
            x={plot.x + band * active}
            y={plot.y}
            width={band}
            height={plot.height}
            rx={px(radius["radius-xs"])}
            fill="var(--rw-color-state-hover)"
          />
        )}
      </ZIndexLayer>
      <ZIndexLayer zIndex={POINT_LAYER}>
        {active !== null && cursor ? (
          <line
            x1={x}
            x2={x}
            y1={plot.y}
            y2={plot.y + plot.height}
            stroke="var(--rw-color-border-strong)"
          />
        ) : null}
        {[...marks].reverse().map((m) => (
          <circle
            key={m.key}
            data-chart-dot=""
            cx={x}
            cy={y(m.value)}
            r={m.main ? 4.5 : 4}
            fill={m.color}
            stroke="var(--rw-color-surface)"
            strokeWidth={2}
          />
        ))}
        <rect
          data-chart-plot=""
          x={plot.x}
          y={plot.y}
          width={plot.width}
          height={plot.height}
          fill="transparent"
          onPointerMove={(event: PointerEvent<SVGRectElement>) => {
            if (event.pointerType !== "touch") at(event);
          }}
          onClick={at}
        />
      </ZIndexLayer>
    </>
  );
}

/** Puts the hint in the status box over the chart, beside the point. */
function HintLayer({
  status,
  scroller,
  index,
  count,
  bars,
  top,
  children,
}: {
  status: HTMLDivElement;
  scroller: { current: HTMLDivElement | null };
  index: number;
  count: number;
  bars: boolean;
  top: number;
  children: ReactNode;
}) {
  const plot = usePlotArea();
  const y = useYAxisScale();
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box || !plot || !y) return;
    const band = plot.width / count;
    const start = plot.x + band * index;
    // Moving with the keys can reach a point that is scrolled out of view.
    if (start < box.scrollLeft) box.scrollLeft = start - plot.x;
    else if (start + band > box.scrollLeft + box.clientWidth)
      box.scrollLeft = start + band - box.clientWidth;
    const place = () => {
      placeHint(status, box, {
        x: start + band / 2 - box.scrollLeft,
        y: y(top) ?? plot.y,
        half: bars ? band / 2 : 0,
        top: plot.y,
        bottom: plot.y + plot.height,
      });
    };
    place();
    box.addEventListener("scroll", place);
    return () => {
      box.removeEventListener("scroll", place);
    };
  });
  return createPortal(children, status);
}
