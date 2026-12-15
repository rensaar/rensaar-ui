import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

/** A key or a shortcut, as printed on the keyboard: "⌘K", "Esc". */
export function Kbd({ className, ...props }: ComponentPropsWithRef<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex shrink-0 items-center rounded-xs bg-surface px-1 font-sans text-2xs font-medium text-muted shadow-button-secondary",
        className,
      )}
      {...props}
    />
  );
}
