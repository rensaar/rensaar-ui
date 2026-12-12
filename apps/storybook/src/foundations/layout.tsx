// Spacing, grid and viewports, shape and elevation: values from the
// generated constants, demonstrated with the theme utilities.
import { breakpoint, layout, radius, space } from "@rensaar/tokens";

const spaceClass: Record<keyof typeof space, string> = {
  "space-1": "w-1",
  "space-2": "w-2",
  "space-3": "w-3",
  "space-4": "w-4",
  "space-6": "w-6",
  "space-8": "w-8",
};

export function SpacingScale() {
  return (
    <table className="border-collapse text-body-sm">
      <thead>
        <tr className="border-b border-divider text-left text-table-head text-muted uppercase">
          <th scope="col" className="py-2 pr-6">
            Token
          </th>
          <th scope="col" className="py-2 pr-6">
            Value
          </th>
          <th scope="col" className="py-2 pr-6">
            Utility step
          </th>
          <th scope="col" className="py-2">
            Size
          </th>
        </tr>
      </thead>
      <tbody>
        {(Object.keys(space) as (keyof typeof space)[]).map((name) => (
          <tr key={name} className="border-b border-divider">
            <td className="py-2 pr-6 font-mono text-code">{name}</td>
            <td className="py-2 pr-6 font-dense text-data">{space[name]}</td>
            <td className="py-2 pr-6 font-mono text-code">
              p-{name.slice("space-".length)}, gap-{name.slice("space-".length)}
              …
            </td>
            <td className="py-2">
              <span
                aria-hidden="true"
                className={`block h-3 bg-accent ${spaceClass[name]}`}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Viewports() {
  const rows = [
    [
      "Mobile",
      `below ${breakpoint["bp-tablet"]}`,
      "4",
      layout["grid-gutter-mobile"],
      layout["page-margin-mobile"],
      "(none)",
    ],
    [
      "Tablet",
      `from ${breakpoint["bp-tablet"]}`,
      "8",
      layout["grid-gutter-tablet"],
      layout["page-margin-tablet"],
      "tablet:",
    ],
    [
      "Desktop",
      `from ${breakpoint["bp-desktop"]}`,
      "12",
      layout["grid-gutter-desktop"],
      layout["page-margin-desktop"],
      "desktop:",
    ],
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-body-sm">
        <thead>
          <tr className="border-b border-divider text-left text-table-head text-muted uppercase">
            {["Viewport", "Width", "Columns", "Gutter", "Margin", "Prefix"].map(
              (h) => (
                <th key={h} scope="col" className="py-2 pr-4">
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="border-b border-divider">
              <th scope="row" className="py-2 pr-4 text-left font-semibold">
                {name}
              </th>
              {cells.map((c, i) => (
                <td key={i} className="py-2 pr-4 font-dense text-data">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The modular grid: 4, 8 and 12 equal columns with the design system's gutters. */
export function GridDemo() {
  return (
    <div className="grid grid-cols-4 gap-gutter-mobile tablet:grid-cols-8 tablet:gap-gutter-tablet desktop:grid-cols-12 desktop:gap-gutter-desktop">
      {Array.from({ length: 12 }, (_, i) => (
        <div
          key={i}
          className="flex h-8 items-center justify-center border border-divider font-dense text-data-label text-muted"
        >
          {i + 1}
        </div>
      ))}
    </div>
  );
}

export function Elevation() {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 tablet:grid-cols-3">
      {[
        ["shadow-sm", "shadow-sm"],
        ["shadow-md", "shadow-md"],
        ["shadow-lg", "shadow-lg"],
      ].map(([name, cls]) => (
        <li
          key={name}
          className={`border border-divider bg-bg p-4 ${cls ?? ""}`}
        >
          <p className="m-0 font-mono text-code">{name}</p>
          <p className="m-0 text-caption text-muted">
            Floating sheets: menus, popovers, toasts, dialogs.
          </p>
        </li>
      ))}
    </ul>
  );
}

export function Radius() {
  return (
    <div className="flex flex-col gap-2">
      <pre className="m-0 overflow-x-auto rounded-code bg-surface p-3 font-mono text-code-block">
        <code>rounded-code = radius-sm = {radius["radius-sm"]}</code>
      </pre>
      <p className="m-0 text-caption text-muted">
        The only radius in use. radius-md ({radius["radius-md"]}) and radius-lg
        ({radius["radius-lg"]}) exist in the tokens but are not exposed as
        utilities: everything else is square.
      </p>
    </div>
  );
}

/**
 * The blueprint frame as a drawing: a hairline box with a "+" registration
 * mark at each corner. Geometry follows the design system's bundle.css
 * reference (an 11-unit cross, centred 0.5 unit outside the corner); the
 * Blueprint component itself arrives in Phase 4.
 */
export function BlueprintDiagram() {
  const w = 240;
  const h = 120;
  const pad = 12;
  const cross = (x: number, y: number) => (
    <g key={`${String(x)}-${String(y)}`}>
      <line x1={x - 5.5} y1={y} x2={x + 5.5} y2={y} />
      <line x1={x} y1={y - 5.5} x2={x} y2={y + 5.5} />
    </g>
  );
  return (
    <svg
      viewBox={`0 0 ${String(w + pad * 2)} ${String(h + pad * 2)}`}
      role="img"
      aria-label="A square hairline frame with a plus-shaped registration mark at each corner"
      className="block w-full max-w-page text-ink"
    >
      <rect
        x={pad}
        y={pad}
        width={w}
        height={h}
        fill="none"
        stroke="var(--rs-color-divider)"
        strokeWidth={1}
      />
      <g stroke="currentColor" strokeOpacity={0.55} strokeWidth={1}>
        {[
          [pad - 0.5, pad - 0.5],
          [pad + w + 0.5, pad - 0.5],
          [pad - 0.5, pad + h + 0.5],
          [pad + w + 0.5, pad + h + 0.5],
        ].map(([x, y]) => cross(x ?? 0, y ?? 0))}
      </g>
    </svg>
  );
}
