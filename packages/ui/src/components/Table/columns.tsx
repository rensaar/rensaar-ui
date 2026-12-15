"use client";

import {
  createContext,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Columns3, Lock } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { Checkbox } from "../Checkbox/Checkbox.tsx";
import { Icon } from "../Icon/Icon.tsx";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../Popover/Popover.tsx";
import { BIG_STEP, MIN, NAME_MIN, STEP } from "./column-sizes.ts";

export interface TableColumn {
  /** What the cells of this column pass as `column`. */
  id: string;
  /** Its name, as in its header. */
  label: string;
  /** Off until someone turns it on. */
  defaultHidden?: boolean;
}

/** What someone changed about a table's columns, by column id. */
export interface TableLayout {
  /** In pixels. Empty until someone resizes a column. */
  widths: Record<string, number>;
  /** Only the columns someone turned on or off. */
  shown: Record<string, boolean>;
}

export interface TableColumnText {
  /** The button and its panel. Default "Columns". */
  columns: string;
  /** Default "7 of 9". */
  count: (shown: number, total: number) => string;
  /** Default "Reset". */
  reset: string;
  /** Says why the first column can't be turned off. Default "Always shown". */
  alwaysShown: string;
  /** Names a handle. Default "Resize Modules column". */
  resize: (label: string) => string;
}

const defaultText: TableColumnText = {
  columns: "Columns",
  count: (shown, total) => `${String(shown)} of ${String(total)}`,
  reset: "Reset",
  alwaysShown: "Always shown",
  resize: (label) => `Resize ${label} column`,
};

const untouched: TableLayout = { widths: {}, shown: {} };

/** What every cell needs to know. It doesn't change while a column is dragged. */
interface Cells {
  isShown: (id: string | undefined) => boolean;
  /** Someone resized a column: each now has a width, and cuts what is longer. */
  fixed: boolean;
  /** The column that stays in view. */
  pinned: string | undefined;
}

/** What the headers and the table need on top: the widths. */
interface Widths {
  layout: TableLayout;
  setLayout: (next: TableLayout) => void;
  settle: (next: TableLayout) => void;
  columns: readonly TableColumn[];
  heads: Map<string, HTMLElement>;
  /** The last column in view takes the room that is left. */
  last: string | undefined;
  text: TableColumnText;
}

const CellsContext = createContext<Cells>({
  isShown: () => true,
  fixed: false,
  pinned: undefined,
});
const WidthsContext = createContext<Widths | null>(null);

export const useCells = () => useContext(CellsContext);

function read(key: string): TableLayout | undefined {
  try {
    const saved = JSON.parse(
      localStorage.getItem(key) ?? "null",
    ) as Partial<TableLayout> | null;
    if (!saved) return undefined;
    return { widths: saved.widths ?? {}, shown: saved.shown ?? {} };
  } catch {
    return undefined;
  }
}

export interface ColumnOptions {
  columns?: readonly TableColumn[] | undefined;
  resizable: boolean;
  pinFirstColumn: boolean;
  storageKey?: string | undefined;
  defaultLayout?: TableLayout | undefined;
  onLayoutChange?: ((layout: TableLayout) => void) | undefined;
  text?: Partial<TableColumnText> | undefined;
}

const none: readonly TableColumn[] = [];

export function useColumns({
  columns = none,
  resizable,
  pinFirstColumn,
  storageKey,
  defaultLayout = untouched,
  onLayoutChange,
  text,
}: ColumnOptions) {
  const [layout, setLayout] = useState(defaultLayout);
  const [heads] = useState(() => new Map<string, HTMLElement>());
  const report = useRef(onLayoutChange);
  useEffect(() => {
    report.current = onLayoutChange;
  });
  // After hydration, so the server's markup and the browser's first agree.
  useEffect(() => {
    const saved = storageKey ? read(storageKey) : undefined;
    if (saved) setLayout(saved);
  }, [storageKey]);

  const settle = useCallback(
    (next: TableLayout) => {
      setLayout(next);
      report.current?.(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Private windows may refuse: the columns then last for this visit.
      }
    },
    [storageKey],
  );

  const { shown } = layout;
  const visible = useMemo(
    () =>
      columns.filter((c, i) => i === 0 || (shown[c.id] ?? !c.defaultHidden)),
    [columns, shown],
  );
  const fixed = resizable && Object.keys(layout.widths).length > 0;
  const pinned = pinFirstColumn ? columns[0]?.id : undefined;
  const cells = useMemo<Cells>(() => {
    const off = new Set(
      columns.filter((c) => !visible.includes(c)).map((c) => c.id),
    );
    return {
      isShown: (id) => id === undefined || !off.has(id),
      fixed,
      pinned,
    };
  }, [columns, visible, fixed, pinned]);
  const words = useMemo(() => ({ ...defaultText, ...text }), [text]);
  const widths = useMemo<Widths | null>(
    () =>
      resizable
        ? {
            layout,
            setLayout,
            settle,
            columns,
            heads,
            last: visible.at(-1)?.id,
            text: words,
          }
        : null,
    [resizable, layout, settle, columns, heads, visible, words],
  );

  // A column turned on after a resize has no width yet: its content's.
  useLayoutEffect(() => {
    if (!fixed) return;
    const missing = visible.filter(
      (c) => layout.widths[c.id] === undefined && heads.has(c.id),
    );
    if (missing.length === 0) return;
    setLayout({
      ...layout,
      widths: {
        ...layout.widths,
        ...Object.fromEntries(
          missing.map((c) => [
            c.id,
            contentWidth(heads.get(c.id), least(columns, c.id)),
          ]),
        ),
      },
    });
  }, [fixed, visible, layout, heads, columns]);

  return { cells, widths, visible, layout, settle, words };
}

export function ColumnsProvider({
  cells,
  widths,
  children,
}: {
  cells: Cells;
  widths: Widths | null;
  children: ReactNode;
}) {
  return (
    <CellsContext value={cells}>
      <WidthsContext value={widths}>{children}</WidthsContext>
    </CellsContext>
  );
}

const least = (columns: readonly TableColumn[], id: string) =>
  columns[0]?.id === id ? NAME_MIN : MIN;

/** How wide a column is with nothing cut: the table lays itself out that way for a moment, unseen. */
function contentWidth(head: HTMLElement | undefined, min: number): number {
  const table = head?.closest("table");
  if (!head || !table) return min;
  const scroller = table.parentElement;
  const at = scroller?.scrollLeft ?? 0;
  const before = [table.style.cssText, head.style.cssText] as const;
  Object.assign(table.style, {
    tableLayout: "auto",
    width: "auto",
    minWidth: "0",
  });
  head.style.width = "auto";
  const width = Math.ceil(head.getBoundingClientRect().width);
  [table.style.cssText, head.style.cssText] = before;
  if (scroller) scroller.scrollLeft = at;
  return Math.max(min, width);
}

/** The table's own width once its columns have theirs. */
export function useTableWidth(table: {
  current: HTMLTableElement | null;
}): number | undefined {
  const { fixed, isShown } = useCells();
  const widths = useContext(WidthsContext);
  const [others, setOthers] = useState(0);
  // Checkboxes and row actions: their width comes from their class.
  useLayoutEffect(() => {
    if (!fixed || !widths) return;
    const named = new Set(widths.heads.values());
    let sum = 0;
    for (const cell of table.current?.tHead?.rows[0]?.cells ?? [])
      if (!named.has(cell)) sum += cell.offsetWidth;
    setOthers(sum);
  }, [fixed, widths, table]);
  if (!fixed || !widths) return undefined;
  return widths.columns
    .filter((c) => isShown(c.id))
    .reduce((sum, c) => sum + (widths.layout.widths[c.id] ?? 0), others);
}

/** A header's own width, if it has one. The last column takes what is left. */
export function useHeadWidth(id: string | undefined): number | undefined {
  const { fixed } = useCells();
  const widths = useContext(WidthsContext);
  if (!fixed || !widths || id === undefined || id === widths.last)
    return undefined;
  return widths.layout.widths[id];
}

/** Whether this column can be resized. */
export function useResizable(id: string | undefined): boolean {
  const widths = useContext(WidthsContext);
  return id !== undefined && Boolean(widths?.columns.some((c) => c.id === id));
}

/** The right edge of a header: drag it, or use the arrow keys. */
export function ResizeHandle({ column }: { column: string }) {
  const own = useRef<HTMLSpanElement>(null);
  const { pinned } = useCells();
  const widths = useContext(WidthsContext);
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{
    at: number;
    width: number;
    /** To go back to, if the drag is called off. */
    before: TableLayout;
    /** The same columns, each with the width it has now. */
    base: TableLayout;
  }>(null);
  const heads = widths?.heads;
  useLayoutEffect(() => {
    const head = own.current?.parentElement;
    if (!head || !heads) return;
    heads.set(column, head);
    const measure = () => {
      setWidth(Math.round(head.getBoundingClientRect().width));
    };
    measure();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure);
    observer?.observe(head);
    return () => {
      observer?.disconnect();
      heads.delete(column);
    };
  }, [heads, column]);
  if (!widths) return null;

  const { layout, setLayout, settle, columns, text } = widths;
  const min = least(columns, column);
  const label = columns.find((c) => c.id === column)?.label ?? column;

  /** The columns as they are now, with this one at another width. */
  const resized = (to: number, from = layout): TableLayout => {
    const now: Record<string, number> = {};
    for (const [id, head] of widths.heads)
      // To the fraction: rounded down, it would cut its longest text.
      now[id] = head.getBoundingClientRect().width;
    return {
      ...from,
      widths: { ...now, ...from.widths, [column]: Math.max(min, to) },
    };
  };

  const dragged = (event: PointerEvent) => {
    const { current } = start;
    if (!current || event.clientX === current.at) return undefined;
    return resized(
      Math.round(current.width + event.clientX - current.at),
      current.base,
    );
  };

  const stop = () => {
    start.current = null;
    setDragging(false);
  };

  const fit = () => {
    settle(resized(contentWidth(widths.heads.get(column), min)));
  };

  // Measured now: the state follows a frame later, and keys repeat faster.
  const widthNow = () => {
    const head = widths.heads.get(column);
    return head ? Math.round(head.getBoundingClientRect().width) : width;
  };

  const handleKeys = (event: KeyboardEvent) => {
    const step = event.shiftKey ? BIG_STEP : STEP;
    if (event.key === "ArrowRight") settle(resized(widthNow() + step));
    else if (event.key === "ArrowLeft") settle(resized(widthNow() - step));
    else if (event.key === "Home") settle(resized(min));
    else if (event.key === "Enter") fit();
    else return;
    event.preventDefault();
  };

  // The browser scrolls it into view, but not out from under a pinned column.
  const reveal = () => {
    const head = widths.heads.get(column);
    const name = pinned && widths.heads.get(pinned);
    const scroller = head?.closest("table")?.parentElement;
    if (!head || !name || !scroller || column === pinned) return;
    const under =
      name.getBoundingClientRect().right - head.getBoundingClientRect().left;
    if (under > 0) scroller.scrollLeft -= under;
  };

  const shownWidth = `${String(width)} px`;
  return (
    <span
      ref={own}
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={text.resize(label)}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuetext={shownWidth}
      data-dragging={dragging || undefined}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = {
          at: event.clientX,
          width: widthNow(),
          before: layout,
          base: resized(widthNow()),
        };
        setDragging(true);
      }}
      onPointerMove={(event) => {
        const next = dragged(event);
        if (next) setLayout(next);
      }}
      onPointerUp={(event) => {
        const next = dragged(event);
        if (next) settle(next);
        stop();
      }}
      onPointerCancel={() => {
        if (start.current) setLayout(start.current.before);
        stop();
      }}
      onDoubleClick={fit}
      onFocus={reveal}
      onKeyDown={handleKeys}
      className="group/resize absolute inset-y-0 right-0 hidden w-splitter-size cursor-col-resize touch-none outline-hidden tablet:block pointer-coarse:hidden"
    >
      <span className="absolute inset-y-2 right-0 w-canvas-line-weight rounded-full group-hover/head:bg-rule-strong group-focus-visible/resize:bg-focus-ring group-data-dragging/resize:bg-focus-ring" />
      <span
        aria-hidden="true"
        className="absolute top-full right-0 z-tooltip mt-1 hidden rounded-xs bg-selection-tag px-1.5 text-2xs leading-xs font-regular text-selection-tag-text tabular-nums group-focus-visible/resize:block group-data-dragging/resize:block"
      >
        {shownWidth}
      </span>
    </span>
  );
}

/** The "Columns" button, and the panel where people choose which ones show. */
export function ColumnChooser({
  columns,
  visible,
  layout,
  onChange,
  text,
}: {
  columns: readonly TableColumn[];
  visible: readonly TableColumn[];
  layout: TableLayout;
  onChange: (next: TableLayout) => void;
  text: TableColumnText;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" className="ml-auto">
          <Icon icon={Columns3} />
          {text.columns}{" "}
          <span className="font-regular text-muted tabular-nums">
            {text.count(visible.length, columns.length)}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={text.columns}
        className="max-h-listbox-max-height w-popover-width overflow-y-auto p-1 text-md"
      >
        <div className="flex items-center justify-between px-2 pt-1 pb-2">
          <span className="font-semibold text-strong">{text.columns}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange({ ...layout, shown: {} });
            }}
          >
            {text.reset}
          </Button>
        </div>
        {columns.map((column, i) => {
          const locked = i === 0;
          const on = visible.includes(column);
          // The name alone is no table: one more column stays on.
          const only = on && visible.length === 2;
          return (
            <Checkbox
              key={column.id}
              checked={on}
              disabled={locked || only}
              onCheckedChange={(checked) => {
                onChange({
                  ...layout,
                  shown: { ...layout.shown, [column.id]: checked },
                });
              }}
              className={cn(
                "flex min-h-option-height items-center gap-3 rounded-xs px-2 *:first:mt-0 pointer-coarse:min-h-touch pointer-coarse:py-0",
                locked
                  ? "text-muted"
                  : "has-disabled:text-disabled not-has-disabled:hover:bg-state-hover",
              )}
            >
              <span className="min-w-0 flex-1 truncate">{column.label}</span>{" "}
              {locked ? (
                <span title={text.alwaysShown} className="inline-flex">
                  <Icon icon={Lock} size="sm" />
                  <span className="sr-only">{text.alwaysShown}</span>
                </span>
              ) : null}
            </Checkbox>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}
