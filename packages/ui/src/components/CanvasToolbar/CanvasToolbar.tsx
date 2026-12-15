"use client";

import {
  type ComponentPropsWithRef,
  Fragment,
  type KeyboardEvent,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";
import type { LucideIcon } from "lucide-react";
import { duration, space } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { useCanvasCompact } from "../Canvas/canvas-context.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Kbd } from "../Kbd/Kbd.tsx";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "../Menu/Menu.tsx";
import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";
import { ToolButton } from "./ToolButton.tsx";

export interface CanvasToolVariant {
  /** What `onValueChange` reports when it is picked. */
  value: string;
  /** "Draw boundary": a verb and its object. */
  label: string;
  icon: LucideIcon;
}

export interface CanvasTool extends CanvasToolVariant {
  /** The key that picks it, "B". Shown in the tooltip and the name; the app listens for it. */
  shortcut?: string;
  /**
   * Kinds of the same tool: distance or area. The button picks the last one
   * used; a press and hold, a right-click or an arrow key opens the choice.
   */
  variants?: CanvasToolVariant[];
}

export interface CanvasToolGroup {
  /** Names the group when it is folded into one button: "Draw". */
  label: string;
  tools: CanvasTool[];
  /** On a narrow canvas, fold the group into one button that holds its tools. */
  fold?: boolean;
}

export interface CanvasToolbarAction {
  label: string;
  icon: LucideIcon;
  /** "⌘Z". The app listens for it. */
  shortcut?: string;
  onSelect: () => void;
  /** Nothing to undo. The button stays. */
  disabled?: boolean;
  /** Leave it out of the narrow row: Redo. */
  wideOnly?: boolean;
}

export interface CanvasToolbarProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "onSelect"
> {
  /** Names the toolbar. Default "Tools". */
  "aria-label"?: string;
  /** Navigate, draw, annotate: a hairline between each. */
  groups: CanvasToolGroup[];
  /** The active tool (or variant). */
  value: string;
  onValueChange: (value: string) => void;
  /** Undo and Redo, at the end. */
  actions?: CanvasToolbarAction[];
  /** The phone form: a row, with folded groups. Follows the `Canvas` around it. */
  compact?: boolean;
}

/** How long a press opens a tool's variants, like a system long press. */
const HOLD = 400;
const tooltipDelay = Number.parseFloat(duration["duration-base"]);
const tooltipOffset = Number.parseFloat(space["space-2"]);

interface Entry {
  key: string;
  label: string;
  icon: LucideIcon;
  shortcut?: string;
  /** The value its button picks. */
  pick: string;
  pressed: boolean;
  menuLabel: string;
  variants?: (CanvasToolVariant & { shortcut?: string })[];
}

/** The tool a button stands for, given the value and what was used before. */
function entryOf(tool: CanvasTool, value: string, recent: string[]): Entry {
  const { label, icon, shortcut, variants } = tool;
  if (!variants?.length)
    return {
      key: tool.value,
      label,
      icon,
      shortcut,
      pick: tool.value,
      pressed: tool.value === value,
      menuLabel: label,
    };
  const latest = recent.find((r) => variants.some((v) => v.value === r));
  const current = variants.find((v) => v.value === latest) ?? variants[0];
  return {
    key: tool.value,
    label,
    icon: latest && current ? current.icon : icon,
    shortcut,
    pick: current?.value ?? tool.value,
    pressed: variants.some((v) => v.value === value),
    menuLabel: label,
    variants,
  };
}

/** A whole group as one button: the tool in use, or else the first. */
function foldedEntry(
  group: CanvasToolGroup,
  value: string,
  recent: string[],
): Entry | undefined {
  const entries = group.tools.map((t) => entryOf(t, value, recent));
  const values = (e: Entry) => e.variants?.map((v) => v.value) ?? [e.pick];
  const latest = recent.find((r) => entries.some((e) => values(e).includes(r)));
  const current =
    entries.find((e) => latest !== undefined && values(e).includes(latest)) ??
    entries[0];
  if (!current) return undefined;
  return {
    ...current,
    key: `fold-${group.label}`,
    pressed: entries.some((e) => e.pressed),
    menuLabel: group.label,
    variants: group.tools.flatMap<CanvasToolVariant & { shortcut?: string }>(
      (t) => (t.variants?.length ? t.variants : [t]),
    ),
  };
}

/**
 * The tools of an editor, one active at a time, floating at the canvas's left.
 * On a narrow canvas it is a row at the bottom. One tab stop: arrow keys move
 * between tools, Enter or Space picks one.
 */
export function CanvasToolbar({
  groups,
  value,
  onValueChange,
  actions = [],
  compact: compactProp,
  className,
  onKeyDown,
  "aria-label": label = "Tools",
  ...props
}: CanvasToolbarProps) {
  const around = useCanvasCompact();
  const compact = compactProp ?? around;
  // Newest first, so a button shows the variant last used, however it was picked.
  const [recent, setRecent] = useState([value]);
  if (recent[0] !== value)
    setRecent([value, ...recent.filter((r) => r !== value)]);

  const rows = groups.map((group) => ({
    label: group.label,
    entries:
      compact && group.fold
        ? [foldedEntry(group, value, recent)].filter((e) => e !== undefined)
        : group.tools.map((t) => entryOf(t, value, recent)),
  }));
  const shownActions = actions.filter((a) => !(compact && a.wideOnly));
  const entries = rows.flatMap((r) => r.entries);
  const keys = [
    ...entries.map((e) => e.key),
    ...shownActions.map((a) => a.label),
  ];
  const [visited, setVisited] = useState<string>();
  const stop =
    visited !== undefined && keys.includes(visited)
      ? visited
      : (entries.find((e) => e.pressed)?.key ?? keys[0]);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const buttons = [
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
        "button[data-tool]",
      ),
    ];
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    // A key pressed in an open menu reaches here too, through React.
    if (at < 0) return;
    const last = buttons.length - 1;
    const to = {
      [compact ? "ArrowRight" : "ArrowDown"]: at === last ? 0 : at + 1,
      [compact ? "ArrowLeft" : "ArrowUp"]: at === 0 ? last : at - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    buttons[to]?.focus();
  }

  const hint = (text: string, shortcut: string | undefined, el: ReactElement) =>
    // No room for tooltips on a narrow canvas.
    compact ? (
      el
    ) : (
      <Tooltip
        side="right"
        sideOffset={tooltipOffset}
        content={
          <span className="flex items-center gap-2">
            {text}
            {shortcut ? (
              <Kbd className="bg-inverse-hover text-on-inverse-muted shadow-none">
                {shortcut}
              </Kbd>
            ) : null}
          </span>
        }
      >
        {el}
      </Tooltip>
    );
  const shared = (key: string) => ({
    "data-tool": "",
    tabIndex: key === stop ? 0 : -1,
    onFocus: () => {
      setVisited(key);
    },
  });

  return (
    <TooltipProvider delayDuration={tooltipDelay}>
      <div
        role="toolbar"
        aria-label={label}
        aria-orientation={compact ? "horizontal" : "vertical"}
        onKeyDown={move}
        className={cn(
          "inline-flex gap-0.5 rounded-md p-1 font-sans glass-chrome",
          !compact && "flex-col",
          className,
        )}
        {...props}
      >
        {rows.map((row, i) => (
          <Fragment key={row.label}>
            {i > 0 ? <Divider compact={compact} /> : null}
            {row.entries.map((entry) => {
              const button = {
                ...shared(entry.key),
                icon: entry.icon,
                label: entry.label,
                shortcut: entry.shortcut,
                "aria-pressed": entry.pressed,
              };
              const pick = () => {
                onValueChange(entry.pick);
              };
              return entry.variants ? (
                <FlyoutTool
                  key={entry.key}
                  entry={entry}
                  value={value}
                  compact={compact}
                  onPick={pick}
                  onValueChange={onValueChange}
                  button={button}
                  hint={hint}
                />
              ) : (
                <Fragment key={entry.key}>
                  {hint(
                    entry.label,
                    entry.shortcut,
                    <ToolButton {...button} onClick={pick} />,
                  )}
                </Fragment>
              );
            })}
          </Fragment>
        ))}
        {shownActions.length > 0 ? <Divider compact={compact} /> : null}
        {shownActions.map((action) => (
          <Fragment key={action.label}>
            {hint(
              action.label,
              action.shortcut,
              <ToolButton
                {...shared(action.label)}
                icon={action.icon}
                label={action.label}
                shortcut={action.shortcut}
                // Still focusable, so focus isn't lost on the last undo.
                aria-disabled={action.disabled ? true : undefined}
                onClick={() => {
                  if (!action.disabled) action.onSelect();
                }}
              />,
            )}
          </Fragment>
        ))}
      </div>
    </TooltipProvider>
  );
}

function Divider({ compact }: { compact: boolean }) {
  return (
    <span
      role="separator"
      aria-orientation={compact ? "vertical" : "horizontal"}
      className={cn(
        "shrink-0 bg-rule",
        compact ? "mx-1 my-1.5 w-px" : "mx-1.5 my-1 h-px",
      )}
    />
  );
}

interface FlyoutToolProps {
  entry: Entry;
  value: string;
  compact: boolean;
  onPick: () => void;
  onValueChange: (value: string) => void;
  button: ComponentPropsWithRef<typeof ToolButton>;
  hint: (
    text: string,
    shortcut: string | undefined,
    el: ReactElement,
  ) => ReactElement;
}

/** A tool with variants. A click picks it; holding it opens the choice. */
function FlyoutTool({
  entry,
  value,
  compact,
  onPick,
  onValueChange,
  button,
  hint,
}: FlyoutToolProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number>(undefined);
  const held = useRef(false);
  const release = () => {
    window.clearTimeout(timer.current);
  };
  useEffect(() => release, []);

  return (
    // The menu's own trigger opens on any press; here a press picks the tool,
    // so only the gestures below open it.
    <Menu
      open={open}
      onOpenChange={(next) => {
        if (!next) setOpen(false);
      }}
    >
      {hint(
        entry.label,
        entry.shortcut,
        <MenuTrigger asChild>
          <ToolButton
            {...button}
            flyout
            onPointerDown={(event) => {
              held.current = false;
              if (event.button !== 0) return;
              timer.current = window.setTimeout(() => {
                held.current = true;
                setOpen(true);
              }, HOLD);
            }}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onContextMenu={(event) => {
              event.preventDefault();
              release();
              setOpen(true);
            }}
            onClick={(event) => {
              if (held.current) {
                held.current = false;
                return;
              }
              event.currentTarget.focus();
              onPick();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onPick();
              }
              // Away from the toolbar, where the menu appears.
              if (event.key === (compact ? "ArrowUp" : "ArrowRight")) {
                event.preventDefault();
                setOpen(true);
              }
            }}
          />
        </MenuTrigger>,
      )}
      <MenuContent
        side={compact ? "top" : "right"}
        align={compact ? "center" : "start"}
        sideOffset={tooltipOffset}
        aria-label={entry.menuLabel}
      >
        <MenuRadioGroup value={value} onValueChange={onValueChange}>
          {entry.variants?.map((v) => (
            <MenuRadioItem key={v.value} value={v.value} shortcut={v.shortcut}>
              <Icon icon={v.icon} />
              {v.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
