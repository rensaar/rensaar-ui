import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";

export interface NorthArrowProps extends Omit<
  ComponentPropsWithRef<"button">,
  "children" | "onClick"
> {
  /** Where north points on screen, in degrees clockwise from up. Default 0. */
  bearing?: number;
  /** Turn the view so north is up again. */
  onReset: () => void;
  /** Its name and hint while north is up. Default "North is up". */
  northUpLabel?: string;
  /** Its name and hint while the view is turned. Default "Turn north up". */
  turnLabel?: string;
}

/** Which way is north. A click turns north up again. */
export function NorthArrow({
  bearing = 0,
  onReset,
  northUpLabel = "North is up",
  turnLabel = "Turn north up",
  className,
  ...props
}: NorthArrowProps) {
  const label = bearing % 360 === 0 ? northUpLabel : turnLabel;
  return (
    <TooltipProvider>
      <Tooltip content={label}>
        <button
          type="button"
          aria-label={label}
          onClick={onReset}
          className={cn(
            "grid size-control-lg cursor-pointer place-items-center rounded-full touch-area glass-chrome",
            className,
          )}
          {...props}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-icon-xl"
            style={{ rotate: `${String(bearing)}deg` }}
          >
            <path d="M12 3 L15 12 L9 12 Z" className="fill-danger" />
            <path
              d="M12 21 L9 12 L15 12 Z"
              className="fill-current text-muted"
            />
          </svg>
        </button>
      </Tooltip>
    </TooltipProvider>
  );
}
