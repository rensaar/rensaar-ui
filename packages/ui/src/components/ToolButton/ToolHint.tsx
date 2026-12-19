import type { ReactNode } from "react";
import { space } from "@rensaar/tokens";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import { Tooltip, type TooltipProps } from "../Tooltip/Tooltip.tsx";

/** Between a tool and what opens beside it. */
export const toolOffset = Number.parseFloat(space["space-2"]);

export interface ToolHintProps {
  label: string;
  shortcut?: string;
  /**
   * Where it opens: into the canvas, away from the edge the tool sits on.
   * Default: right, for a tool on the left edge.
   */
  side?: TooltipProps["side"];
  /** The `ToolButton`. */
  children: ReactNode;
}

/** A `ToolButton`'s tooltip: what it does, and its key. Never on touch. */
export function ToolHint({
  label,
  shortcut,
  side = "right",
  children,
}: ToolHintProps) {
  return (
    <Tooltip
      side={side}
      sideOffset={toolOffset}
      content={
        <span className="flex items-center gap-2">
          {label}
          {shortcut ? <Shortcut keys={shortcut} /> : null}
        </span>
      }
    >
      {children}
    </Tooltip>
  );
}
