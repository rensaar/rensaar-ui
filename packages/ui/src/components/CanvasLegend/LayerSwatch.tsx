import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

/** The tokens a plan is drawn in. A layer has the same one in the plan, the legend and the layer list. */
export type LayerColor =
  | "chart-1"
  | "chart-2"
  | "chart-3"
  | "chart-4"
  | "chart-5"
  | "text-muted"
  | "border-strong";

export type LayerSwatchStyle =
  | {
      /** `fill` for areas, `line` for roads, `dashed` for cables and boundaries. */
      shape?: "fill" | "line" | "dashed";
      color: LayerColor;
    }
  | {
      /** An area nothing may be built on: always red. */
      shape: "zone";
      color?: undefined;
    };

const SHAPE = {
  fill: "h-3 rounded-xs bg-current",
  line: "h-canvas-line-weight bg-current",
  dashed: "line-dashed",
  zone: "h-3 rounded-xs bg-danger-subtle inset-ring inset-ring-danger-border",
} as const;

/** How a layer is drawn on the canvas, at the size of a word. Decoration: its name is beside it. */
export function LayerSwatch({
  shape = "fill",
  color,
  className,
  ...props
}: LayerSwatchStyle & Omit<ComponentPropsWithRef<"span">, "color">) {
  return (
    <span
      aria-hidden="true"
      className={cn("w-3 shrink-0", SHAPE[shape], className)}
      // The colour is data: which token this layer is drawn in.
      style={color ? { color: `var(--rw-color-${color})` } : undefined}
      {...props}
    />
  );
}
