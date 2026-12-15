import type { ReactNode } from "react";
import { space } from "@rensaar/tokens";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import { Tooltip, type TooltipProps } from "../Tooltip/Tooltip.tsx";

/** Between a tool and what opens beside it. */
export const toolOffset = Number.parseFloat(space["space-2"]);

export interface ToolHintProps extends Pick<TooltipProps, "side"> {
  label: string;
  shortcut?: string;
  /** The button. */
  children: ReactNode;
}

/** A tool's tooltip: what it does, and its key. */
export function ToolHint({ label, shortcut, side, children }: ToolHintProps) {
  return (
    <Tooltip
      side={side}
      sideOffset={toolOffset}
      content={
        <span className="flex items-center gap-2">
          {label}
          {shortcut ? (
            <Shortcut
              keys={shortcut}
              capClassName="bg-inverse-hover text-on-inverse-muted shadow-none"
            />
          ) : null}
        </span>
      }
    >
      {children}
    </Tooltip>
  );
}
