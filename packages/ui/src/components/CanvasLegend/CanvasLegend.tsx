"use client";

import {
  type ComponentPropsWithRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
  useState,
} from "react";
import { ChevronDown, Layers, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { useCanvasCompact } from "../Canvas/canvas-context.ts";
import { Icon } from "../Icon/Icon.tsx";
import { LayerSwatch, type LayerSwatchStyle } from "./LayerSwatch.tsx";

export interface CanvasLegendItem {
  id: string;
  name: string;
  /** How it is drawn, or your own small picture of it. */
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
  /**
   * Whether the list shows under the heading, when the app keeps the choice. A
   * compact legend ignores it: it starts as its button.
   */
  open?: boolean;
  /** Whether it starts open. Default true. */
  defaultOpen?: boolean;
  /** Called when the heading is pressed. */
  onOpenChange?: (open: boolean) => void;
  /** The folded button's icon. Default the layers. */
  icon?: LucideIcon;
}

/**
 * What the colours and lines on the canvas mean. Its heading opens and closes
 * it. On a narrow canvas it folds into a button.
 */
export function CanvasLegend({
  items,
  title = "Legend",
  compact: compactProp,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  icon = Layers,
  className,
  ...props
}: CanvasLegendProps) {
  const around = useCanvasCompact();
  const compact = compactProp ?? around;
  // The narrow form starts folded, whatever was chosen on a wide canvas.
  const [unfolded, setUnfolded] = useState(false);
  const [inner, setInner] = useState(defaultOpen);
  const open = compact || (openProp ?? inner);
  const id = useId();
  return (
    <div
      className={cn("flex flex-col items-start gap-2", className)}
      {...props}
    >
      {!compact || unfolded ? (
        <div
          id={`${id}-legend`}
          data-legend-list=""
          role="group"
          aria-labelledby={`${id}-title`}
          className="grid gap-1.5 rounded-md px-3 py-2.5 font-sans text-xs text-default glass-chrome"
        >
          {compact ? (
            <span
              id={`${id}-title`}
              className="mb-0.5 font-semibold text-strong"
            >
              {title}
            </span>
          ) : (
            <button
              type="button"
              id={`${id}-title`}
              aria-expanded={open}
              aria-controls={open ? `${id}-list` : undefined}
              onClick={() => {
                setInner(!open);
                onOpenChange?.(!open);
              }}
              className="-mt-1 -mb-0.5 flex min-h-control-xs cursor-pointer items-center gap-1 rounded-xs text-left font-semibold text-strong touch-area"
            >
              {title}
              <Icon
                icon={ChevronDown}
                size="sm"
                className={cn(
                  "ml-auto text-muted transition-transform motion-reduce:transition-none",
                  !open && "-rotate-90",
                )}
              />
            </button>
          )}
          {open ? (
            <ul id={`${id}-list`} className="grid gap-1.5">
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
          ) : null}
        </div>
      ) : null}
      {compact ? (
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={unfolded}
          aria-controls={unfolded ? `${id}-legend` : undefined}
          className="rounded-md glass-chrome"
          onClick={() => {
            setUnfolded(!unfolded);
          }}
        >
          <Icon icon={icon} />
          {title}
        </Button>
      ) : null}
    </div>
  );
}
