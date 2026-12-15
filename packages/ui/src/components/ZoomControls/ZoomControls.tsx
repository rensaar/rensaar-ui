"use client";

import { type ComponentPropsWithRef, useRef, useState } from "react";
import { Minus, Plus, Scan } from "lucide-react";
import { space } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { ToolButton } from "../CanvasToolbar/ToolButton.tsx";
import { ToolHint } from "../CanvasToolbar/ToolHint.tsx";
import { TooltipProvider } from "../Tooltip/Tooltip.tsx";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "../Menu/Menu.tsx";

export interface ZoomControlsProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** The zoom, in percent. Shown as a whole number. */
  value: number;
  /** Called with a level from the menu: 50, 100 or 200. */
  onValueChange: (percent: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  /** Show the whole site. */
  onFit: () => void;
  /** Show what is selected. Leave it out when nothing is. */
  onFitSelection?: () => void;
  /** The levels in the menu. */
  presets?: number[];
  /** Zoom out stops here. */
  min?: number;
  /** Zoom in stops here. */
  max?: number;
  /** Names the group. Default "Zoom". */
  "aria-label"?: string;
}

// From the value up over the group's own padding, then a gap.
const menuOffset =
  Number.parseFloat(space["space-1"]) + Number.parseFloat(space["space-2"]);

/**
 * Zoom out, the level, zoom in, and fit: at the canvas's bottom right. The
 * level opens a menu of the same actions and a few set levels. The app listens
 * for the shortcuts it shows.
 */
export function ZoomControls({
  value,
  onValueChange,
  onZoomIn,
  onZoomOut,
  onFit,
  onFitSelection,
  presets = [50, 100, 200],
  min = 0,
  max = Number.POSITIVE_INFINITY,
  className,
  ref,
  "aria-label": label = "Zoom",
  ...props
}: ZoomControlsProps) {
  const group = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(group, ref);
  const level = useRef<HTMLButtonElement>(null);
  // The menu hangs from the level but lines up with the whole group.
  const [inset, setInset] = useState(0);
  const percent = `${String(Math.round(value))}%`;
  const atMin = value <= min;
  const atMax = value >= max;
  return (
    <TooltipProvider>
      <div
        ref={mergedRef}
        role="group"
        aria-label={label}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-md p-1 font-sans glass-chrome",
          className,
        )}
        {...props}
      >
        <ToolHint label="Zoom out" shortcut="−" side="top">
          <ToolButton
            icon={Minus}
            label="Zoom out"
            shortcut="−"
            aria-disabled={atMin ? true : undefined}
            onClick={() => {
              if (!atMin) onZoomOut();
            }}
          />
        </ToolHint>
        <Menu
          onOpenChange={(open) => {
            if (!open || !group.current || !level.current) return;
            setInset(
              level.current.getBoundingClientRect().right -
                group.current.getBoundingClientRect().right,
            );
          }}
        >
          <MenuTrigger asChild>
            <button
              ref={level}
              type="button"
              aria-label={`Zoom ${percent}, choose a level`}
              className="h-control-md min-w-control-2xl cursor-pointer rounded-sm px-2 text-sm font-medium text-strong tabular-nums transition-control hover:bg-state-hover active:bg-state-pressed pointer-coarse:h-touch"
            >
              {percent}
            </button>
          </MenuTrigger>
          <MenuContent
            side="top"
            align="end"
            alignOffset={inset}
            sideOffset={menuOffset}
            aria-label="Zoom level"
          >
            <MenuItem shortcut="+" disabled={atMax} onSelect={onZoomIn}>
              Zoom in
            </MenuItem>
            <MenuItem shortcut="−" disabled={atMin} onSelect={onZoomOut}>
              Zoom out
            </MenuItem>
            <MenuSeparator />
            <MenuItem shortcut="⇧1" onSelect={onFit}>
              Fit to site
            </MenuItem>
            <MenuItem
              shortcut="⇧2"
              disabled={!onFitSelection}
              onSelect={onFitSelection}
            >
              Fit to selection
            </MenuItem>
            <MenuSeparator />
            <MenuRadioGroup
              value={String(Math.round(value))}
              onValueChange={(next) => {
                onValueChange(Number(next));
              }}
            >
              {presets.map((p) => (
                <MenuRadioItem key={p} value={String(p)}>
                  {p}%
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
        <ToolHint label="Zoom in" shortcut="+" side="top">
          <ToolButton
            icon={Plus}
            label="Zoom in"
            shortcut="+"
            aria-disabled={atMax ? true : undefined}
            onClick={() => {
              if (!atMax) onZoomIn();
            }}
          />
        </ToolHint>
        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-1 h-icon-lg w-px shrink-0 bg-rule"
        />
        <ToolHint label="Fit to site" shortcut="⇧1" side="top">
          <ToolButton
            icon={Scan}
            label="Fit to site"
            shortcut="⇧1"
            onClick={onFit}
          />
        </ToolHint>
      </div>
    </TooltipProvider>
  );
}
