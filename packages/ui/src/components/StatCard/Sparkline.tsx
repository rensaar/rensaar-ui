"use client";

import { useId } from "react";

// The card's drawing board, and the part of its height that the line uses.
const WIDTH = 220;
const HEIGHT = 40;
const TOP = 6;
const BOTTOM = 30;

/** The shape of the last few periods, under a stat. The number says the rest. */
export function Sparkline({ values: all }: { values: number[] }) {
  const id = useId();
  const values = all.filter(Number.isFinite);
  if (values.length < 2) return null;
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const points = values
    .map((value, i) => {
      const x = (i / (values.length - 1)) * WIDTH;
      const y =
        range === 0
          ? (TOP + BOTTOM) / 2
          : BOTTOM - ((value - low) / range) * (BOTTOM - TOP);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      preserveAspectRatio="none"
      className="mt-2 block h-sparkline-height w-full overflow-visible"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--rw-color-chart-area)" />
          <stop
            offset="1"
            stopColor="var(--rw-color-chart-area)"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${String(HEIGHT)} ${points} ${String(WIDTH)},${String(HEIGHT)}`}
        fill={`url(#${id})`}
      />
      <polyline
        points={points}
        fill="none"
        stroke="var(--rw-color-chart-1)"
        strokeWidth="var(--rw-chart-line-weight)"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
