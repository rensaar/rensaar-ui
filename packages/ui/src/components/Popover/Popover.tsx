import type { ComponentPropsWithRef } from "react";
import { Popover as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { floatingOffset, sheetClasses } from "../../lib/floating.ts";

// No "use client" here: these wrap Radix parts, which carry their own.

/** Short, interactive content anchored to its trigger. */
export const Popover = Primitive.Root;

/** The control that opens the popover: pass your `Button` with `asChild`. */
export const PopoverTrigger = Primitive.Trigger;

/** Closes the popover from inside it. */
export const PopoverClose = Primitive.Close;

/**
 * `.popover`: a floating sheet with `space-3` padding and 14px text, at
 * least `menu-min-width`, `space-1` from its trigger.
 */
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
          "min-w-menu-min-width p-3 font-body text-input-text",
          className,
        )}
      />
    </Primitive.Portal>
  );
}
