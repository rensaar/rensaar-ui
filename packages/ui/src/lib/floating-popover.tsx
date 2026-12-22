"use client";

import type { ComponentPropsWithRef } from "react";
import { Popover } from "radix-ui";
import { cn } from "./cn.ts";
import { floatingMotion, floatingOffset, sheetClasses } from "./floating.ts";
import { Openings, useOpening } from "./openings.tsx";

/** Radix's popover, new each time it opens. */
export function FloatingRoot({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ComponentPropsWithRef<typeof Popover.Root>) {
  return (
    <Openings {...{ open, defaultOpen, onOpenChange }}>
      {(root) => <Popover.Root {...props} {...root} />}
    </Openings>
  );
}

/** The sheet that floats from it. Each part sets its own size and padding. */
export function FloatingContent({
  className,
  sideOffset = floatingOffset,
  onCloseAutoFocus,
  ...props
}: ComponentPropsWithRef<typeof Popover.Content>) {
  const opening = useOpening(onCloseAutoFocus);
  return (
    <Popover.Portal key={opening.key}>
      <Popover.Content
        sideOffset={sideOffset}
        {...props}
        onCloseAutoFocus={opening.onCloseAutoFocus}
        className={cn(sheetClasses, floatingMotion, className)}
      />
    </Popover.Portal>
  );
}
