import type { ComponentPropsWithRef } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface RemoveButtonProps extends Omit<
  ComponentPropsWithRef<"button">,
  "children" | "disabled"
> {
  /** "Remove" and what it removes: "Remove Karnataka". */
  "aria-label": string;
}

/**
 * The small cross at the end of a tag or a filter chip. It can't be disabled:
 * leave it out when the tag can't be removed.
 */
export function RemoveButton({ className, ...props }: RemoveButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "grid size-icon-lg shrink-0 cursor-pointer place-items-center rounded-xs text-muted touch-area hover:bg-state-hover hover:text-strong",
        className,
      )}
    >
      <Icon icon={X} size="xs" />
    </button>
  );
}
