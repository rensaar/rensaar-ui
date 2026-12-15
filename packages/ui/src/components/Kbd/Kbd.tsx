import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

/** One key, as printed on the keyboard: "R", "Esc". For a combination, a `Shortcut`. */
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
