export interface PlantSketchProps {
  "aria-label": string;
  /** Tables in each half of a row, and rows above and below the road. */
  across?: number;
  above?: number;
  below?: number;
}

/**
 * The plant the Hero, LandingPage and ProjectDetailPage cards draw: rows of
 * tables either side of a cross of roads. Placeholder: never ship it.
 */
export function PlantSketch({
  across = 10,
  above = 6,
  below = 7,
  ...props
}: PlantSketchProps) {
  const half = across * 36;
  const road = 48 + above * 22;
  const right = 92 + half * 2;
  const bottom = road + 18 + below * 22;
  const rows = [
    ...Array.from({ length: above }, (_, i) => 48 + i * 22),
    ...Array.from({ length: below }, (_, i) => road + 14 + i * 22),
  ];
  const columns = [62, 76 + half].flatMap((start) =>
    Array.from({ length: across }, (_, i) => start + i * 36),
  );
  return (
    <svg
      viewBox={`0 0 ${String(right + 44)} ${String(bottom + 40)}`}
      role="img"
      className="block w-full bg-subtle"
      {...props}
    >
      <path
        d={`M24 22 L${String(right + 14)} 14 L${String(right + 26)} ${String(bottom + 18)} L34 ${String(bottom + 26)} Z`}
        className="fill-surface"
        style={{ stroke: "var(--rw-color-border-strong)" }}
        strokeDasharray="6 5"
      />
      <path
        d={`M44 36 L${String(right - 4)} 30 L${String(right + 6)} ${String(bottom)} L52 ${String(bottom + 7)} Z`}
        className="fill-none stroke-canvas-grid"
      />
      {rows.flatMap((y) =>
        columns.map((x) => (
          <rect
            key={`${String(x)}-${String(y)}`}
            x={x}
            y={y}
            width="33"
            height="9"
            rx="1"
            className="fill-chart-1"
          />
        )),
      )}
      <g style={{ fill: "var(--rw-color-border-strong)" }}>
        <rect x="44" y={road - 2} width={right - 44} height="8" rx="2" />
        <rect x={63 + half} y="36" width="10" height={bottom - 34} rx="2" />
      </g>
      <g className="fill-chart-4">
        <rect x={37 + half} y={road - 5} width="16" height="14" rx="2" />
        <rect x={83 + half} y={road - 5} width="16" height="14" rx="2" />
      </g>
    </svg>
  );
}
