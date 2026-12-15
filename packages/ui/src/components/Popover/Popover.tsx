import type { ComponentPropsWithRef } from "react";
import { Popover as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";

// No "use client" here: these wrap Radix parts, which carry their own.

/** Short, interactive content anchored to its trigger. */
export const Popover = Primitive.Root;

/** The control that opens the popover: pass your `Button` with `asChild`. */
export const PopoverTrigger = Primitive.Trigger;

/** Closes the popover from inside it. */
export const PopoverClose = Primitive.Close;

/** The floating panel: as wide as its content, up to `popover-width`. */
export function PopoverContent({
  className,
  sideOffset = floatingOffset,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        sideOffset={sideOffset}
        {...props}
        className={cn(
          sheetClasses,
          floatingMotion,
          "max-w-popover-width min-w-menu-min-width bg-surface-raised p-3",
          className,
        )}
      />
    </Primitive.Portal>
  );
}
