import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { Canvas, type CanvasLayer, type CanvasLegendItem } from "@rensaar/ui";

const ROWS = [96, 120, 144, 168, 192, 216, 258, 282, 306, 330, 354, 378, 402];
const HANDLES = [443.5, 473.5];

/**
 * The cards' illustrative plan: a placeholder, not a real layout. It lives in
 * the stories only and isn't part of the package.
 */
export function PlanDrawing({ tall = false }: { tall?: boolean }) {
  const hatch = useId();
  const low = tall ? 40 : 0;
  const run = 422 + low;
  return (
    <svg
      viewBox={`0 0 900 ${String(520 + low)}`}
      role="img"
      aria-label="Layout plan"
      className="size-full font-sans"
    >
      <defs>
        <pattern
          id={hatch}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" className="fill-danger-subtle" />
          <line y2="8" strokeWidth="2" className="stroke-danger-border" />
        </pattern>
      </defs>
      <path
        d={`M40 48 L830 30 L864 ${String(460 + low)} L70 ${String(486 + low)} Z`}
        strokeWidth="1.5"
        strokeDasharray="8 6"
        className="fill-surface stroke-current text-muted"
      />
      <path
        d={`M66 72 L808 56 L838 ${String(438 + low)} L92 ${String(462 + low)} Z`}
        fill="none"
        style={{ stroke: "var(--rw-color-border-strong)" }}
      />
      <ellipse
        cx="725"
        cy="134"
        rx="75"
        ry="48"
        fill={`url(#${hatch})`}
        strokeWidth="1.25"
        className="stroke-danger-border"
      />
      <g className="fill-chart-1">
        {ROWS.flatMap((y, row) =>
          Array.from({ length: row < 4 ? 11 : 16 }, (_, i) => (
            <rect
              key={`${String(y)}-${String(i)}`}
              x={i < 8 ? 104 + i * 40 : 453 + (i - 8) * 40}
              y={y}
              width="37"
              height="11"
              rx="1"
            />
          )),
        )}
      </g>
      <g style={{ fill: "var(--rw-color-border-strong)" }}>
        <rect x="80" y="248" width="724" height="10" rx="2" />
        <rect x="433" y="70" width="10" height={380 + low} rx="2" />
      </g>
      <g
        fill="none"
        strokeWidth="1.75"
        strokeDasharray="5 4"
        className="stroke-chart-3"
      >
        {[408, 462].map((x) => (
          <path
            key={x}
            d={`M${String(x)} 253 L${String(x)} ${String(run)} L750 ${String(run)}`}
          />
        ))}
      </g>
      <g className="fill-chart-4">
        {[399, 453].flatMap((x) =>
          [244, 418].map((y) => (
            <rect
              key={`${String(x)}-${String(y)}`}
              x={x}
              y={y}
              width="18"
              height="18"
              rx="2"
            />
          )),
        )}
      </g>
      <rect
        x="750"
        y={410 + low}
        width="34"
        height="26"
        rx="2"
        className="fill-current text-strong"
      />
      <g fontSize="10" className="fill-current text-muted">
        <text x="767" y={450 + low} textAnchor="middle">
          Substation
        </text>
        <text x="86" y="111" textAnchor="end">
          5.8 m
        </text>
        <path d="M92 96 V120 M88 96 H96 M88 120 H96" stroke="currentColor" />
      </g>
      <g strokeWidth="1.5" className="stroke-selection">
        <rect
          x="447"
          y="238"
          width="30"
          height="30"
          className="fill-selection-fill"
        />
        {HANDLES.flatMap((x) =>
          [234.5, 264.5].map((y) => (
            <rect
              key={`${String(x)}-${String(y)}`}
              x={x}
              y={y}
              width="7"
              height="7"
              className="fill-surface"
            />
          )),
        )}
      </g>
      <g transform="translate(485 216)">
        <rect width="58" height="18" rx="4" className="fill-selection-tag" />
        <text
          x="29"
          y="12.5"
          fontSize="10"
          textAnchor="middle"
          className="fill-current font-semibold text-selection-tag-text"
        >
          B-07
        </text>
      </g>
    </svg>
  );
}

export interface PlanCanvasProps extends ComponentPropsWithRef<"div"> {
  /** The canvas's height, in dots of its grid. */
  dots?: number;
  tall?: boolean;
  artClassName?: string;
  children?: ReactNode;
}

/** A canvas holding the placeholder plan, clear of the tools over it. */
export function PlanCanvas({
  dots,
  tall,
  artClassName = "",
  children,
  ...props
}: PlanCanvasProps) {
  return (
    <Canvas
      style={
        dots
          ? { height: `calc(var(--rw-space-5) * ${String(dots)})` }
          : undefined
      }
      {...props}
    >
      <div
        className={`absolute inset-0 p-4 pb-canvas-above-tools @tablet/canvas:p-6 @tablet/canvas:pl-canvas-beside-tools ${artClassName}`}
      >
        <PlanDrawing tall={tall} />
      </div>
      {children}
    </Canvas>
  );
}

export const LEGEND: CanvasLegendItem[] = [
  { id: "t", name: "Tables", swatch: { color: "chart-1" }, value: "1,248" },
  { id: "i", name: "Inverters", swatch: { color: "chart-4" }, value: "4" },
  {
    id: "ac",
    name: "AC cable",
    swatch: { shape: "dashed", color: "chart-3" },
    value: "2.4 km",
  },
  {
    id: "r",
    name: "Road",
    swatch: { shape: "line", color: "border-strong" },
    value: "1.1 km",
  },
  { id: "e", name: "Exclusion zone", swatch: { shape: "zone" }, value: "1" },
];

export const LAYERS: CanvasLayer[] = [
  {
    id: "site",
    name: "Site boundary",
    swatch: { shape: "dashed", color: "text-muted" },
    locked: true,
  },
  {
    id: "zones",
    name: "Exclusion zones",
    swatch: { shape: "zone" },
    count: "1",
  },
  {
    id: "blocks",
    name: "Blocks",
    swatch: { color: "chart-1" },
    count: "2",
    children: [
      {
        id: "a",
        name: "Block A",
        swatch: { color: "chart-1" },
        count: "624",
        children: [
          { id: "a1", name: "Inverter A-01", swatch: { color: "chart-4" } },
        ],
      },
      {
        id: "b",
        name: "Block B",
        swatch: { color: "chart-1" },
        count: "624",
        children: [
          { id: "b7", name: "Inverter B-07", swatch: { color: "chart-4" } },
          { id: "b8", name: "Inverter B-08", swatch: { color: "chart-4" } },
        ],
      },
    ],
  },
  {
    id: "roads",
    name: "Roads",
    swatch: { shape: "line", color: "border-strong" },
    count: "1.1 km",
  },
  {
    id: "ac",
    name: "AC cables",
    swatch: { shape: "dashed", color: "chart-3" },
    count: "2.4 km",
  },
  {
    id: "dc",
    name: "DC strings",
    swatch: { color: "chart-2" },
    count: "3,744",
    hidden: true,
  },
  { id: "notes", name: "Notes", swatch: { color: "text-muted" }, count: "3" },
];
