import type { ComponentPropsWithRef } from "react";
import { Popover as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { FloatingContent, FloatingRoot } from "../../lib/floating-popover.tsx";

// No "use client" here: the parts these wrap carry their own.

/** Short, interactive content anchored to its trigger. */
export const Popover = FloatingRoot;

/** The control that opens the popover: pass your `Button` with `asChild`. */
export const PopoverTrigger = Primitive.Trigger;

/** Closes the popover from inside it. */
export const PopoverClose = Primitive.Close;

/** The floating panel: as wide as its content, up to `popover-width`. */
export function PopoverContent({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Content>) {
  return (
    <FloatingContent
      {...props}
      className={cn(
        "max-w-popover-width min-w-menu-min-width bg-surface-raised p-3",
        className,
      )}
    />
  );
}
