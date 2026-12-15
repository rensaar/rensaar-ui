"use client";

import { type ComponentPropsWithRef, useLayoutEffect, useRef } from "react";
import { cn } from "../../lib/cn.ts";
import { ChartHint } from "../Chart/ChartHint.tsx";
import { ChartSwatch } from "../Chart/ChartSwatch.tsx";
import { placeHint } from "../Chart/place-hint.ts";
import { SLATE, colorAt, defaultFormat } from "../Chart/series.ts";
import { useActivePoint } from "../Chart/use-active-point.ts";

export interface DonutPart {
  label: string;
  value: number;
  /** Everything else added up: slate, and last whatever its size. */
  other?: boolean;
}

export interface DonutChartProps extends Omit<
  ComponentPropsWithRef<"figure">,
  "children"
> {
  /** What it shows, for screen readers: "Capital cost by category". */
  "aria-label": string;
  /** Five at most, with "Other" for the rest. They are drawn largest first. */
  data: DonutPart[];
  /** What the whole is, under the number in the middle: "Total capex". */
  totalLabel: string;
  /** A value with its unit: "₹ 112.4 Cr". Default: grouped digits. */
  format?: (value: number) => string;
  /** After its name, for screen readers. Default "Use the arrow keys to move along it." */
  instructions?: string;
}

// The card's drawing: a ring 14 thick on a 100 by 100 board, with small gaps.
const RADIUS = 40;
const STROKE = 14;
const GAP = 1.2;
const FADED = 0.4;
const ROUND = 2 * Math.PI * RADIUS;

/**
 * One whole split into a few parts. The list beside it has the numbers. Never
 * put two side by side to compare: use a `BarChart`.
 */
export function DonutChart({
  data,
  totalLabel,
  format = defaultFormat,
  instructions = "Use the arrow keys to move along it.",
  "aria-label": label,
  className,
  ...props
}: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const sorted = [...data].sort(
    (a, b) =>
      Number(a.other ?? false) - Number(b.other ?? false) || b.value - a.value,
  );
  const parts = sorted.map((d, i) => {
    const before = sorted.slice(0, i).reduce((sum, p) => sum + p.value, 0);
    const share = total > 0 ? d.value / total : 0;
    return {
      ...d,
      share,
      start: total > 0 ? before / total : 0,
      percent: `${String(Math.round(share * 100))}%`,
      color: d.other ? SLATE : colorAt(i),
    };
  });
  const point = useActivePoint<HTMLDivElement>(parts.length);
  const { active, setActive } = point;
  const status = useRef<HTMLDivElement>(null);
  const part = active === null ? undefined : parts[active];
  const middle = part ? part.start + part.share / 2 : 0;
  useLayoutEffect(() => {
    const box = status.current;
    const ring = point.ref.current;
    const frame = box?.parentElement;
    if (!box || !ring || !frame || active === null) return;
    const size = ring.offsetWidth;
    const angle = 2 * Math.PI * middle;
    const reach = (RADIUS + STROKE / 2) / 100;
    const y = ring.offsetTop + size * (0.5 - reach * Math.cos(angle));
    placeHint(box, frame, {
      x: ring.offsetLeft + size * (0.5 + reach * Math.sin(angle)),
      y,
      half: 0,
      top: ring.offsetTop,
      bottom: ring.offsetTop + size,
    });
  });
  return (
    <figure
      aria-label={label}
      className={cn(
        "relative flex flex-wrap items-center gap-6 font-sans",
        className,
      )}
      {...props}
    >
      <div
        ref={point.ref}
        aria-label={`${label}. ${instructions}`}
        {...point.plotProps}
        className="relative shrink-0 rounded-full"
        style={{ width: "calc(var(--rw-empty-art-width) * 1.25)" }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          fill="none"
          strokeWidth={STROKE}
          className="block w-full -rotate-90"
        >
          <circle cx="50" cy="50" r={RADIUS} className="stroke-muted" />
          {parts.map((p, i) => (
            <circle
              key={p.label}
              data-chart-part=""
              cx="50"
              cy="50"
              r={RADIUS}
              stroke={p.color}
              strokeDasharray={`${String(
                Math.max(0, p.share * ROUND - (parts.length > 1 ? GAP : 0)),
              )} ${String(ROUND)}`}
              strokeDashoffset={-p.start * ROUND}
              pointerEvents="stroke"
              opacity={active !== null && active !== i ? FADED : undefined}
              className="transition-opacity duration-fast"
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setActive(i);
              }}
              onClick={() => {
                setActive(i);
              }}
            />
          ))}
        </svg>
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center text-xs text-muted"
        >
          <span className="text-lg font-semibold text-strong tabular-nums">
            {format(total)}
          </span>
          {totalLabel}
        </p>
      </div>
      <p className="sr-only">{`${totalLabel}: ${format(total)}`}</p>
      <ul className="flex min-w-0 flex-auto flex-col gap-2 text-sm text-muted">
        {parts.map((p, i) => (
          <li
            key={p.label}
            className="flex items-center gap-2"
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setActive(i);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") setActive(null);
            }}
          >
            <ChartSwatch color={p.color} />
            {p.label}{" "}
            <span className="ml-auto pl-4 font-medium whitespace-nowrap text-strong tabular-nums">
              {format(p.value)}
            </span>{" "}
            <span className="min-w-control-md text-right tabular-nums">
              {p.percent}
            </span>
          </li>
        ))}
      </ul>
      <div
        ref={status}
        role="status"
        className="pointer-events-none absolute z-tooltip max-w-full"
      >
        {part ? (
          <ChartHint
            title={part.label}
            rows={[
              {
                label: part.percent,
                value: format(part.value),
                color: part.color,
              },
            ]}
          />
        ) : null}
      </div>
    </figure>
  );
}
