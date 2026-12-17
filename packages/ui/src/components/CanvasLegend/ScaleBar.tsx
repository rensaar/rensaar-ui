import type { ComponentPropsWithRef } from "react";
import { layout } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";

const SEGMENTS = 4;
const NOMINAL = SEGMENTS * Number.parseFloat(layout["scale-bar-segment"]);

/**
 * The round length (1, 2 or 5 times a power of ten) whose bar comes closest to
 * the drawn size: 10, 20, 50, 100, 200, 500 m, 1 km.
 */
export function scaleLength(metresPerPixel: number): number {
  const ideal = metresPerPixel * NOMINAL;
  if (!(ideal > 0) || !Number.isFinite(ideal)) return 0;
  const power = 10 ** Math.floor(Math.log10(ideal));
  const off = (n: number) => Math.abs(Math.log(n / ideal));
  return [1, 2, 5, 10]
    .map((n) => n * power)
    .reduce((best, n) => (off(n) < off(best) ? n : best));
}

const figure = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 });

export interface ScaleBarProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** How many metres one screen pixel covers at the current zoom. */
  metresPerPixel: number;
}

/**
 * The plan's scale, in a round length. The length steps as people zoom and the
 * bar stretches a little between steps, so it always measures true.
 */
export function ScaleBar({
  metresPerPixel,
  className,
  ...props
}: ScaleBarProps) {
  const metres = scaleLength(metresPerPixel);
  if (metres === 0) return null;
  const km = metres >= 1000;
  const full = km ? metres / 1000 : metres;
  const words = km ? "kilometre" : "metre";
  const stretch = metres / (metresPerPixel * NOMINAL);
  return (
    <div
      role="img"
      aria-label={`Scale: ${figure.format(full)} ${words}${full === 1 ? "" : "s"}`}
      className={cn(
        "grid w-fit gap-1 rounded-md px-2.5 py-2 font-sans text-2xs leading-none font-medium text-default tabular-nums glass-chrome",
        className,
      )}
      {...props}
    >
      <div
        className="flex h-1.5 text-strong inset-ring inset-ring-current"
        // The bar's length is the measurement itself.
        style={{
          width: `calc(var(--rw-scale-bar-segment) * ${String(SEGMENTS * stretch)})`,
        }}
      >
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span key={i} className={cn("flex-1", i % 2 === 0 && "bg-current")} />
        ))}
      </div>
      <div className="flex justify-between gap-2">
        <span>0</span>
        <span>{figure.format(full / 2)}</span>
        <span>
          {figure.format(full)} {km ? "km" : "m"}
        </span>
      </div>
    </div>
  );
}
