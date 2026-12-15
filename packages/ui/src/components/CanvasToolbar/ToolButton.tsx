"use client";

import type { ComponentPropsWithRef } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { keyText, useKeyPlatform } from "../../lib/shortcut.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface ToolButtonProps extends Omit<
  ComponentPropsWithRef<"button">,
  "children"
> {
  icon: LucideIcon;
  label: string;
  /** Part of its name: "Draw boundary (B)". */
  shortcut?: string;
  /** It holds variants: a small mark in its corner. */
  flyout?: boolean;
}

/** One icon button on a canvas's floating surface. */
export function ToolButton({
  icon,
  label,
  shortcut,
  flyout = false,
  className,
  ...props
}: ToolButtonProps) {
  const platform = useKeyPlatform();
  return (
    <button
      type="button"
      aria-label={
        shortcut ? `${label} (${keyText(shortcut, platform)})` : label
      }
      className={cn(
        "relative grid size-control-md shrink-0 cursor-pointer touch-manipulation place-items-center rounded-sm text-muted transition-control select-none pointer-coarse:size-touch",
        "not-aria-disabled:hover:bg-state-hover not-aria-disabled:hover:text-strong not-aria-disabled:active:bg-state-pressed",
        "aria-pressed:bg-brand-subtle aria-pressed:text-brand-text aria-pressed:inset-ring aria-pressed:inset-ring-brand-border",
        "aria-disabled:cursor-not-allowed aria-disabled:text-disabled",
        flyout && "flyout-mark",
        className,
      )}
      {...props}
    >
      <Icon icon={icon} />
    </button>
  );
}
