"use client";

import type { ComponentPropsWithRef } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { ariaKeys, keyText, useKeyPlatform } from "../../lib/shortcut.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface ToolButtonProps extends Omit<
  ComponentPropsWithRef<"button">,
  "children"
> {
  icon: LucideIcon;
  /** What it does: "Zoom in". It is the button's name. */
  label: string;
  /** Its key, as a Mac prints it. Part of its name: "Layers (L)". */
  shortcut?: string;
  /** It opens a set of tools: a small mark in its corner. */
  flyout?: boolean;
  /** It stays focusable, so its name and hint can still be read. */
  disabled?: boolean;
}

/**
 * One icon button on the floating chrome over a canvas or a map. It has no
 * surface of its own. Give it `aria-pressed` only when it stays on.
 */
export function ToolButton({
  icon,
  label,
  shortcut,
  flyout = false,
  disabled = false,
  onClick,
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
      aria-keyshortcuts={shortcut ? ariaKeys(shortcut, platform) : undefined}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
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
