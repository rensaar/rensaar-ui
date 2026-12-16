import type { ComponentPropsWithRef, ReactNode } from "react";
import { Tooltip as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { floatingOffset } from "../../lib/floating.ts";

// No "use client" here: these wrap Radix parts, which carry their own.

/**
 * Wrap the app (once). Tooltips show after a short delay on hover,
 * and at once on keyboard focus.
 */
export function TooltipProvider({
  delayDuration = 400,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Provider>) {
  return <Primitive.Provider delayDuration={delayDuration} {...props} />;
}

export interface TooltipProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Content>,
  "content"
> {
  /** The hint: a few words, never a link, button or essential information. */
  content: ReactNode;
  /** The one element it describes, such as an icon button. */
  children: ReactNode;
}

/**
 * A short hint that names a control or adds a detail to it, on an inverted
 * surface. Radix ties it to its trigger with `aria-describedby` and hides it
 * on Escape.
 */
export function Tooltip({
  content,
  children,
  className,
  sideOffset = floatingOffset,
  ...props
}: TooltipProps) {
  return (
    <Primitive.Root>
      <Primitive.Trigger asChild>{children}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          sideOffset={sideOffset}
          {...props}
          className={cn(
            "z-tooltip max-w-tooltip-max-width rounded-xs bg-surface-inverse px-2 py-1 font-sans text-xs text-on-inverse shadow-md *:focus-on-inverse",
            // A key cap in the hint takes the inverse surface's colours.
            "[&_kbd]:bg-inverse-hover [&_kbd]:text-on-inverse-muted [&_kbd]:shadow-none",
            "animate-fade data-[state=closed]:animate-exit",
            className,
          )}
        >
          {content}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
