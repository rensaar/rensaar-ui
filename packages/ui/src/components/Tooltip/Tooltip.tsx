import type { ComponentPropsWithRef, ReactNode } from "react";
import { Tooltip as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { floatingOffset } from "../../lib/floating.ts";

// No "use client" here: these wrap Radix parts, which carry their own.

/**
 * Wrap the app (once). Tooltips show after 500ms on hover, as the Tooltip
 * card says, and at once on keyboard focus.
 */
export function TooltipProvider({
  delayDuration = 500,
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
 * `.tooltip`: a short hint in the `hint` type style (12px / 1.4), ink
 * reversed onto paper, at most
 * `tooltip-max-width`. Square, no shadow, no marks. Radix ties it to its
 * trigger with `aria-describedby` and hides it on Escape.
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
            "z-50 max-w-tooltip-max-width bg-ink px-2 py-1 font-body text-hint text-bg",
            className,
          )}
        >
          {content}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
