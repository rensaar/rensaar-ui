"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useRef,
  useState,
} from "react";
import { LocateFixed, Minus, Plus, Scan } from "lucide-react";
import { space } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { useCanvasCompact } from "../Canvas/canvas-context.ts";
import { Icon } from "../Icon/Icon.tsx";
import { ToolButton } from "../CanvasToolbar/ToolButton.tsx";
import { ToolHint } from "../CanvasToolbar/ToolHint.tsx";
import { TooltipProvider } from "../Tooltip/Tooltip.tsx";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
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
  /** Called with a level from the menu: 50, 100 or 200, and 100 for "Actual size". */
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
  /** The phone form: a column without the level. Follows the `Canvas` around it. */
  compact?: boolean;
  /** Names the group. Default "Zoom". */
  "aria-label"?: string;
}

// From the value up over the group's own padding, then a gap.
const menuOffset =
  Number.parseFloat(space["space-1"]) + Number.parseFloat(space["space-2"]);

interface ZoomGroupProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** The level as it reads on the button: "100%", "1 : 2,500". */
  level: string;
  /** The button's name. */
  levelLabel: string;
  menuLabel: string;
  /** The menu's items. */
  menu: ReactNode;
  fitLabel: string;
  fitShortcut: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  atMin: boolean;
  atMax: boolean;
  compact?: boolean;
}

/** The buttons both kinds of zoom share. What the level means is theirs. */
function ZoomGroup({
  level: text,
  levelLabel,
  menuLabel,
  menu,
  fitLabel,
  fitShortcut,
  onZoomIn,
  onZoomOut,
  onFit,
  atMin,
  atMax,
  compact,
  className,
  ref,
  "aria-label": label = "Zoom",
  ...props
}: ZoomGroupProps) {
  const group = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(group, ref);
  const level = useRef<HTMLButtonElement>(null);
  // The menu hangs from the level but lines up with the whole group.
  const [inset, setInset] = useState(0);
  const narrow = useCanvasCompact();
  const phone = compact ?? narrow;
  const side = phone ? "left" : "top";
  const zoomOut = (
    <ToolHint label="Zoom out" shortcut="−" side={side}>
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
  );
  const zoomIn = (
    <ToolHint label="Zoom in" shortcut="+" side={side}>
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
  );
  return (
    <TooltipProvider>
      <div
        ref={mergedRef}
        role="group"
        aria-label={label}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-md p-1 font-sans glass-chrome",
          phone && "flex-col",
          className,
        )}
        {...props}
      >
        {phone ? (
          <>
            {zoomIn}
            {zoomOut}
          </>
        ) : (
          <>
            {zoomOut}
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
                  aria-label={levelLabel}
                  className="h-control-md min-w-control-2xl cursor-pointer rounded-sm px-2 text-sm font-medium text-strong tabular-nums transition-control hover:bg-state-hover active:bg-state-pressed pointer-coarse:h-touch"
                >
                  {text}
                </button>
              </MenuTrigger>
              <MenuContent
                side="top"
                align="end"
                alignOffset={inset}
                sideOffset={menuOffset}
                aria-label={menuLabel}
              >
                {menu}
              </MenuContent>
            </Menu>
            {zoomIn}
            <span
              role="separator"
              aria-orientation="vertical"
              className="mx-1 h-icon-lg w-px shrink-0 bg-rule"
            />
          </>
        )}
        <ToolHint label={fitLabel} shortcut={fitShortcut} side={side}>
          <ToolButton
            icon={Scan}
            label={fitLabel}
            shortcut={fitShortcut}
            onClick={onFit}
          />
        </ToolHint>
      </div>
    </TooltipProvider>
  );
}

/**
 * Zoom out, the level, zoom in, and fit: at the canvas's bottom right. The
 * level opens a menu of the same actions and a few set levels. On phones, where
 * people pinch, it is a narrow column without the level. The app listens for
 * the shortcuts it shows.
 */
export function ZoomControls({
  value,
  onValueChange,
  onFitSelection,
  presets = [50, 100, 200],
  min = 0,
  max = Number.POSITIVE_INFINITY,
  ...props
}: ZoomControlsProps) {
  const { onZoomIn, onZoomOut, onFit } = props;
  const percent = `${String(Math.round(value))}%`;
  const atMin = value <= min;
  const atMax = value >= max;
  return (
    <ZoomGroup
      level={percent}
      levelLabel={`Zoom ${percent}, choose a level`}
      menuLabel="Zoom level"
      fitLabel="Fit to site"
      fitShortcut="⇧1"
      atMin={atMin}
      atMax={atMax}
      menu={
        <>
          <MenuItem shortcut="+" disabled={atMax} onSelect={onZoomIn}>
            Zoom in
          </MenuItem>
          <MenuItem shortcut="−" disabled={atMin} onSelect={onZoomOut}>
            Zoom out
          </MenuItem>
          <MenuItem
            shortcut="⇧0"
            onSelect={() => {
              onValueChange(100);
            }}
          >
            Actual size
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
        </>
      }
      {...props}
    />
  );
}

export interface MapScaleControlsProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** The scale now, as the number after "1 :". It reads as the nearest round one. */
  scale: number;
  /** Called with a scale from the menu. */
  onScaleChange: (scale: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  /** Show the whole site. */
  onFit: () => void;
  /** Show what is selected. Leave it out when nothing is. */
  onFitSelection?: () => void;
  /** The scale button's name, given "1 : 2,500". Default "1 : 2,500, choose a scale". */
  scaleLabel?: (scale: string) => string;
  atMin?: boolean;
  atMax?: boolean;
  compact?: boolean;
}

const SCALES = [500, 1_000, 2_500, 5_000, 10_000, 25_000];
const figure = new Intl.NumberFormat("en-IN");

/** The nearest of 1, 2.5 and 5 times a power of ten: 500, 1,000, 2,500. */
export function roundScale(scale: number): number {
  const power = 10 ** Math.floor(Math.log10(scale));
  const off = (n: number) => Math.abs(Math.log(n / scale));
  return [1, 2.5, 5, 10]
    .map((n) => n * power)
    .reduce((best, n) => (off(n) < off(best) ? n : best));
}

/** Zoom on a map: the level is a scale, and the keys are the map's own. */
export function MapScaleControls({
  scale,
  onScaleChange,
  onFitSelection,
  scaleLabel = (level) => `${level}, choose a scale`,
  atMin = false,
  atMax = false,
  ...props
}: MapScaleControlsProps) {
  const now = roundScale(scale);
  const level = `1 : ${figure.format(now)}`;
  return (
    <ZoomGroup
      level={level}
      levelLabel={scaleLabel(level)}
      menuLabel="Scale"
      fitLabel="Fit the site"
      fitShortcut="F"
      atMin={atMin}
      atMax={atMax}
      menu={
        <>
          <MenuLabel>Scale</MenuLabel>
          <MenuRadioGroup
            value={String(now)}
            onValueChange={(next) => {
              onScaleChange(Number(next));
            }}
          >
            {SCALES.map((n) => (
              <MenuRadioItem
                key={n}
                value={String(n)}
                checkAt="end"
                className="tabular-nums"
              >
                1 : {figure.format(n)}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem shortcut="F" onSelect={props.onFit}>
            <Icon icon={Scan} />
            Fit the site
          </MenuItem>
          <MenuItem
            shortcut="Z"
            disabled={!onFitSelection}
            onSelect={onFitSelection}
          >
            <Icon icon={LocateFixed} />
            Zoom to selection
          </MenuItem>
        </>
      }
      {...props}
    />
  );
}
