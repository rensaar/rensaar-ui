import type { ComponentPropsWithRef } from "react";
import { X } from "lucide-react";
import { cn } from "./cn.ts";
import { Icon } from "../components/Icon/Icon.tsx";

/** The small cross on a tag or a filter chip. Name what it removes. */
export function RemoveButton({
  className,
  ...props
}: ComponentPropsWithRef<"button"> & { "aria-label": string }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "grid size-icon-lg shrink-0 cursor-pointer place-items-center rounded-xs text-muted touch-area hover:bg-state-hover hover:text-strong disabled:cursor-not-allowed disabled:bg-transparent disabled:text-disabled",
        className,
      )}
    >
      <Icon icon={X} size="xs" />
    </button>
  );
}
