"use client";

import {
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { GripHorizontal, GripVertical } from "lucide-react";
import { space } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

const STEP = Number.parseFloat(space["space-4"]);

export interface SplitPaneProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** `columns` side by side, `rows` one above the other. */
  orientation?: "columns" | "rows";
  /** The pane with a size of its own. Hidden on phones: offer it there as a sheet or a tab. */
  panel: ReactNode;
  /** The panel comes first, or last. */
  side?: "start" | "end";
  /** The main pane, which takes the rest. */
  children: ReactNode;
  /** Names the divider: "Resize layers". */
  label: string;
  /** The panel's size at first, in pixels. */
  defaultSize: number;
  min: number;
  max: number;
  /** Remember the size, and whether it is shut, in this browser under this key. */
  storageKey?: string;
  /** Called when the size settles; 0 while the panel is shut. */
  onSizeChange?: (size: number) => void;
}

interface Saved {
  size: number;
  shut: boolean;
}

function read(key: string): Saved | undefined {
  try {
    const saved = JSON.parse(
      localStorage.getItem(key) ?? "null",
    ) as Partial<Saved> | null;
    if (typeof saved?.size !== "number") return undefined;
    return { size: saved.size, shut: saved.shut === true };
  } catch {
    return undefined;
  }
}

/**
 * Two panes with a divider people can drag. Pulling the panel well below its
 * smallest size shuts it; Enter or a double click on the divider brings it
 * back at its last size. Arrow keys move the divider, Home and End take it to
 * its limits.
 */
export function SplitPane({
  orientation = "columns",
  panel,
  side = "start",
  children,
  label,
  defaultSize,
  min,
  max,
  storageKey,
  onSizeChange,
  className,
  ...props
}: SplitPaneProps) {
  const columns = orientation === "columns";
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const [state, setState] = useState<Saved>({
    size: clamp(defaultSize),
    shut: false,
  });
  const [dragging, setDragging] = useState(false);
  const start = useRef({ at: 0, size: 0 });
  const { size, shut } = state;

  // After hydration, so the server's markup and the browser's first agree.
  useEffect(() => {
    const saved = storageKey ? read(storageKey) : undefined;
    if (saved)
      setState({
        size: Math.min(max, Math.max(min, saved.size)),
        shut: saved.shut,
      });
  }, [storageKey, min, max]);

  function settle(next: Saved) {
    setState(next);
    onSizeChange?.(next.shut ? 0 : next.size);
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Private windows may refuse: the size then lasts for this visit.
    }
  }

  const position = (event: PointerEvent) =>
    columns ? event.clientX : event.clientY;

  function drag(event: PointerEvent): Saved {
    const by =
      (position(event) - start.current.at) * (side === "start" ? 1 : -1);
    const raw = start.current.size + by;
    // Past the smallest size it holds, then snaps shut half way.
    return raw < min / 2
      ? { size, shut: true }
      : { size: clamp(Math.round(raw)), shut: false };
  }

  function handleKeys(event: KeyboardEvent) {
    const [less, more] = columns
      ? ["ArrowLeft", "ArrowRight"]
      : ["ArrowUp", "ArrowDown"];
    const grow = side === "start" ? more : less;
    const shrink = side === "start" ? less : more;
    let next: Saved | undefined;
    if (event.key === grow)
      next = { size: shut ? size : clamp(size + STEP), shut: false };
    if (event.key === shrink && !shut)
      next = { size: clamp(size - STEP), shut: false };
    if (event.key === "Home") next = { size: min, shut: false };
    if (event.key === "End") next = { size: max, shut: false };
    if (event.key === "Enter") next = { size, shut: !shut };
    if (!next) return;
    event.preventDefault();
    settle(next);
  }

  const pane = (
    <div
      key="panel"
      inert={shut}
      style={{ flexBasis: shut ? 0 : size }}
      className="hidden min-h-0 min-w-0 shrink-0 grow-0 flex-col overflow-hidden *:flex-1 tablet:flex"
    >
      {panel}
    </div>
  );
  const divider = (
    <div
      key="divider"
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={columns ? "vertical" : "horizontal"}
      aria-valuenow={shut ? 0 : size}
      aria-valuemin={shut ? 0 : min}
      aria-valuemax={max}
      data-dragging={dragging || undefined}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { at: position(event), size: shut ? 0 : size };
        setDragging(true);
      }}
      onPointerMove={(event) => {
        if (dragging) setState(drag(event));
      }}
      onPointerUp={(event) => {
        if (!dragging) return;
        setDragging(false);
        if (position(event) !== start.current.at) settle(drag(event));
      }}
      onPointerCancel={() => {
        setDragging(false);
      }}
      onDoubleClick={() => {
        if (shut) settle({ size, shut: false });
      }}
      onKeyDown={handleKeys}
      className={cn(
        "group/splitter relative z-1 hidden shrink-0 touch-none outline-hidden splitter-area tablet:block",
        columns
          ? "-mx-1 w-splitter-size cursor-col-resize"
          : "-my-1 h-splitter-size cursor-row-resize",
        // Shut against the edge, the whole divider stays in view.
        shut &&
          (side === "start"
            ? columns
              ? "ml-0"
              : "mt-0"
            : columns
              ? "mr-0"
              : "mb-0"),
      )}
    >
      <span
        className={cn(
          "absolute bg-rule transition-control group-hover/splitter:bg-focus-ring group-focus-visible/splitter:bg-focus-ring group-data-dragging/splitter:bg-focus-ring",
          columns
            ? "inset-y-0 left-1/2 w-px -translate-x-1/2 group-hover/splitter:w-0.5 group-focus-visible/splitter:w-0.5 group-data-dragging/splitter:w-0.5"
            : "inset-x-0 top-1/2 h-px -translate-y-1/2 group-hover/splitter:h-0.5 group-focus-visible/splitter:h-0.5 group-data-dragging/splitter:h-0.5",
        )}
      />
      <span
        className={cn(
          "absolute top-1/2 left-1/2 grid -translate-1/2 place-items-center rounded-full bg-surface-raised text-muted opacity-0 shadow-sm transition-opacity",
          "group-hover/splitter:opacity-100 group-focus-visible/splitter:opacity-100 group-data-dragging/splitter:opacity-100 pointer-coarse:opacity-100",
          columns ? "h-control-md w-3" : "h-3 w-control-md",
        )}
      >
        <Icon icon={columns ? GripVertical : GripHorizontal} size="sm" />
      </span>
    </div>
  );
  const main = (
    <div
      key="main"
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden *:flex-1"
    >
      {children}
    </div>
  );
  return (
    <div
      className={cn("flex min-h-0 min-w-0", !columns && "flex-col", className)}
      {...props}
    >
      {side === "start" ? [pane, divider, main] : [main, divider, pane]}
    </div>
  );
}
