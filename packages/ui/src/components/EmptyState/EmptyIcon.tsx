import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

/** The raised tile with an icon, where there is nothing to show. */
export function EmptyIcon({
  icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-empty-icon-tile items-center justify-center rounded-md bg-surface-raised text-muted shadow-button-secondary",
        className,
      )}
    >
      <Icon icon={icon} size="lg" />
    </span>
  );
}
