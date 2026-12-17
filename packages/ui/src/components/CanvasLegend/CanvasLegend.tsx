"use client";

import {
  type ComponentPropsWithRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
  useState,
} from "react";
import { Layers, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { useCanvasCompact } from "../Canvas/canvas-context.ts";
import { Icon } from "../Icon/Icon.tsx";
import { LayerSwatch, type LayerSwatchStyle } from "./LayerSwatch.tsx";

export interface CanvasLegendItem {
  id: string;
  name: string;
  /** How it is drawn, or your own small picture of it, such as a `MapSwatch`. */
  swatch: LayerSwatchStyle | ReactElement;
  /** How many, or how long: "1,248", "2.4 km". */
  value?: ReactNode;
}

export interface CanvasLegendProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "title"
> {
  /** The visible layers only, in layer order. */
  items: CanvasLegendItem[];
  /** Default "Legend". */
  title?: string;
  /** The phone form: a button that opens the legend. Follows the `Canvas` around it. */
  compact?: boolean;
  /** The folded button's icon. Default the layers. */
  icon?: LucideIcon;
}

/**
 * What the colours and lines on the canvas mean. On a narrow canvas it folds
 * into a button.
 */
export function CanvasLegend({
  items,
  title = "Legend",
  compact: compactProp,
  icon = Layers,
  className,
  ...props
}: CanvasLegendProps) {
  const around = useCanvasCompact();
  const compact = compactProp ?? around;
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div
      className={cn("flex flex-col items-start gap-2", className)}
      {...props}
    >
      {!compact || open ? (
        <div
          id={`${id}-list`}
          data-legend-list=""
          role="group"
          aria-labelledby={`${id}-title`}
          className="grid gap-1.5 rounded-md px-3 py-2.5 font-sans text-xs text-default glass-chrome"
        >
          <span id={`${id}-title`} className="mb-0.5 font-semibold text-strong">
            {title}
          </span>
          <ul className="grid gap-1.5">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                {isValidElement(item.swatch) ? (
                  item.swatch
                ) : (
                  <LayerSwatch {...item.swatch} />
                )}
                {item.name}
                {item.value === undefined ? null : (
                  <span className="ml-auto pl-3 text-muted tabular-nums">
                    {item.value}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {compact ? (
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={open}
          aria-controls={open ? `${id}-list` : undefined}
          className="rounded-md glass-chrome"
          onClick={() => {
            setOpen(!open);
          }}
        >
          <Icon icon={icon} />
          {title}
        </Button>
      ) : null}
    </div>
  );
}
