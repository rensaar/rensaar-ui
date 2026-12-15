"use client";

import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  type LucideIcon,
  Plus,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";
import { useEscapeToClose } from "../../lib/use-escape-to-close.ts";
import {
  LayerSwatch,
  type LayerSwatchStyle,
} from "../CanvasLegend/LayerSwatch.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Input } from "../Input/Input.tsx";
import { SearchInput } from "../Input/SearchInput.tsx";
import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";

export interface CanvasLayer {
  id: string;
  name: string;
  swatch: LayerSwatchStyle;
  /** In the layer's own unit: "624", "2.4 km". */
  count?: ReactNode;
  hidden?: boolean;
  locked?: boolean;
  /** A group's layers. */
  children?: CanvasLayer[];
}

export interface LayerPanelProps extends Omit<
  ComponentPropsWithRef<"section">,
  "children" | "title" | "onSelect"
> {
  /** In drawing order. */
  layers: CanvasLayer[];
  /** The layers selected on the canvas. */
  selectedIds: string[];
  onSelectedChange: (ids: string[]) => void;
  onHiddenChange: (id: string, hidden: boolean) => void;
  onLockedChange: (id: string, locked: boolean) => void;
  /** The groups open at first. Default: all. */
  defaultExpandedIds?: string[];
  /** Lets people rename a layer: F2, or a double click on its name. */
  onRename?: (id: string, name: string) => void;
  /** Lets people reorder the layers of a group: drag, or Alt with an arrow key. */
  onMove?: (id: string, targetId: string, place: "before" | "after") => void;
  /** Shows the Add button. */
  onAdd?: () => void;
  /** More buttons at the header's end, such as an options menu. */
  actions?: ReactNode;
  /** Default "Layers". */
  title?: string;
  /** Default "Find a layer". */
  searchLabel?: string;
  /** Default "Add layer". */
  addLabel?: string;
  /** Shown when the search finds nothing. Default "No layers match". */
  emptyLabel?: string;
}

interface Row {
  layer: CanvasLayer;
  depth: number;
  parent?: string;
  siblings: CanvasLayer[];
  index: number;
  open: boolean;
}

/** A group's whole tree, or only what leads to a match. */
function matching(layers: CanvasLayer[], query: string): CanvasLayer[] {
  if (!query) return layers;
  return layers.flatMap((layer) => {
    if (layer.name.toLowerCase().includes(query)) return [layer];
    const children = matching(layer.children ?? [], query);
    return children.length > 0 ? [{ ...layer, children }] : [];
  });
}

function rowsOf(
  layers: CanvasLayer[],
  isOpen: (id: string) => boolean,
  depth = 0,
  parent?: string,
): Row[] {
  return layers.flatMap((layer, index) => {
    const open = Boolean(layer.children?.length) && isOpen(layer.id);
    return [
      { layer, depth, parent, siblings: layers, index, open },
      ...(open
        ? rowsOf(layer.children ?? [], isOpen, depth + 1, layer.id)
        : []),
    ];
  });
}

function flip(set: ReadonlySet<string>, ids: string[]): Set<string> {
  const next = new Set(set);
  for (const id of new Set(ids)) if (!next.delete(id)) next.add(id);
  return next;
}

/** The groups a layer sits in, outermost first. */
function groupsAbove(layers: CanvasLayer[], id: string): string[] | undefined {
  for (const layer of layers) {
    if (layer.id === id) return [];
    const inside = groupsAbove(layer.children ?? [], id);
    if (inside) return [layer.id, ...inside];
  }
  return undefined;
}

/**
 * What is on the canvas, in drawing order, with hiding and locking. A tree
 * with one tab stop: arrow keys move, open and close; Enter or Space selects;
 * H hides, L locks, F2 renames.
 */
export function LayerPanel({
  layers,
  selectedIds,
  onSelectedChange,
  onHiddenChange,
  onLockedChange,
  defaultExpandedIds,
  onRename,
  onMove,
  onAdd,
  actions,
  title = "Layers",
  searchLabel = "Find a layer",
  addLabel = "Add layer",
  emptyLabel = "No layers match",
  className,
  ...props
}: LayerPanelProps) {
  const titleId = useId();
  const tree = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  // Groups that differ from the default, so that ones loaded later open too.
  const [openAtFirst] = useState(() =>
    defaultExpandedIds ? new Set(defaultExpandedIds) : undefined,
  );
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());
  const isExpanded = (id: string) =>
    (openAtFirst?.has(id) ?? true) !== toggled.has(id);
  const [visited, setVisited] = useState<string>();
  const [renaming, setRenaming] = useState<string>();
  const [dragged, setDragged] = useState<Row>();
  const [drop, setDrop] = useState<{ id: string; place: "before" | "after" }>();

  const q = query.trim().toLowerCase();
  // A search opens every group it finds something in.
  const rows = rowsOf(matching(layers, q), (id) => q !== "" || isExpanded(id));

  // A layer selected on the canvas comes into view here.
  const selection = selectedIds.join("\n");
  const [revealed, setRevealed] = useState(selection);
  if (revealed !== selection) {
    setRevealed(selection);
    const shut = selectedIds
      .flatMap((id) => groupsAbove(layers, id) ?? [])
      .filter((id) => !isExpanded(id));
    if (shut.length > 0) setToggled(flip(toggled, shut));
  }
  const latest = selectedIds.at(-1);
  useEffect(() => {
    const box = tree.current;
    const row =
      latest !== undefined &&
      box?.querySelector(`[data-layer="${CSS.escape(latest)}"]`);
    if (!box || !row) return;
    // Only the list scrolls, not the page around it.
    const view = box.getBoundingClientRect();
    const at = row.getBoundingClientRect();
    if (at.top < view.top) box.scrollTop -= view.top - at.top;
    else if (at.bottom > view.bottom) box.scrollTop += at.bottom - view.bottom;
  }, [selection, latest]);
  const stop = [visited, ...selectedIds].find((id) =>
    rows.some((r) => r.layer.id === id),
  );
  const stopId = stop ?? rows[0]?.layer.id;

  const focusRow = (id: string | undefined) => {
    if (id === undefined) return;
    tree.current
      ?.querySelector<HTMLElement>(`[data-layer="${CSS.escape(id)}"]`)
      ?.focus();
  };
  const toggle = (id: string) => {
    setToggled(flip(toggled, [id]));
  };
  const select = (id: string, add: boolean) => {
    if (!add) onSelectedChange([id]);
    else if (selectedIds.includes(id))
      onSelectedChange(selectedIds.filter((s) => s !== id));
    else onSelectedChange([...selectedIds, id]);
  };

  function handleKeys(event: KeyboardEvent<HTMLDivElement>, row: Row) {
    if (event.target !== event.currentTarget) return;
    const { layer } = row;
    const at = rows.indexOf(row);
    const group = Boolean(layer.children?.length);
    const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
    const act = () => {
      switch (event.key) {
        case "ArrowDown":
        case "ArrowUp": {
          const step = event.key === "ArrowDown" ? 1 : -1;
          if (event.altKey) {
            const target = row.siblings[row.index + step];
            if (onMove && target && q === "")
              onMove(layer.id, target.id, step > 0 ? "after" : "before");
          } else focusRow(rows[at + step]?.layer.id);
          return true;
        }
        case "ArrowRight":
          if (group && !row.open) toggle(layer.id);
          else if (group) focusRow(rows[at + 1]?.layer.id);
          return true;
        case "ArrowLeft":
          if (row.open && q === "") toggle(layer.id);
          else focusRow(row.parent);
          return true;
        case "Home":
          focusRow(rows[0]?.layer.id);
          return true;
        case "End":
          focusRow(rows.at(-1)?.layer.id);
          return true;
        case "Enter":
        case " ":
          select(layer.id, event.ctrlKey || event.metaKey);
          return true;
        case "F2":
          if (onRename) setRenaming(layer.id);
          return true;
        case "h":
        case "H":
          if (plain) onHiddenChange(layer.id, !layer.hidden);
          return plain;
        case "l":
        case "L":
          if (plain) onLockedChange(layer.id, !layer.locked);
          return plain;
        default:
          return false;
      }
    };
    if (act()) event.preventDefault();
  }

  /** A layer moves among its own group's layers only. */
  const canDropOn = (row: Row) =>
    dragged !== undefined &&
    dragged.parent === row.parent &&
    dragged.layer.id !== row.layer.id;

  function dragOver(event: DragEvent<HTMLDivElement>, row: Row) {
    if (!canDropOn(row)) {
      setDrop(undefined);
      return;
    }
    event.preventDefault();
    const box = event.currentTarget.getBoundingClientRect();
    setDrop({
      id: row.layer.id,
      place: event.clientY < box.top + box.height / 2 ? "before" : "after",
    });
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex min-h-0 min-w-0 flex-col bg-surface font-sans text-md text-default",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-control-xl items-center gap-2 border-b border-default pr-2 pl-4">
        <h2 id={titleId} className="flex-1 font-semibold text-strong">
          {title}
        </h2>
        {onAdd ? (
          <HintedButton icon={Plus} label={addLabel} onClick={onAdd} />
        ) : null}
        {actions}
      </div>
      <div className="px-3 py-2">
        <SearchInput
          size="sm"
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />
      </div>
      {rows.length === 0 ? (
        <p role="status" className="px-4 py-2 text-sm text-muted">
          {emptyLabel}
        </p>
      ) : (
        <div
          ref={tree}
          role="tree"
          aria-labelledby={titleId}
          aria-multiselectable="true"
          className="min-h-0 flex-1 overflow-auto px-2 pt-1 pb-2"
        >
          <TooltipProvider>
            {" "}
            {rows.map((row) => {
              const { layer } = row;
              const group = Boolean(layer.children?.length);
              const selected = selectedIds.includes(layer.id);
              return (
                <div
                  key={layer.id}
                  role="treeitem"
                  data-layer={layer.id}
                  aria-level={row.depth + 1}
                  aria-posinset={row.index + 1}
                  aria-setsize={row.siblings.length}
                  aria-expanded={group ? row.open : undefined}
                  aria-selected={selected}
                  aria-label={[
                    layer.name,
                    typeof layer.count === "string" ||
                    typeof layer.count === "number"
                      ? String(layer.count)
                      : "",
                    layer.hidden ? "hidden" : "",
                    layer.locked ? "locked" : "",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  tabIndex={layer.id === stopId ? 0 : -1}
                  draggable={
                    onMove && q === "" && renaming !== layer.id
                      ? true
                      : undefined
                  }
                  onFocus={() => {
                    setVisited(layer.id);
                  }}
                  onClick={(event) => {
                    select(layer.id, event.ctrlKey || event.metaKey);
                  }}
                  onKeyDown={(event) => {
                    handleKeys(event, row);
                  }}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", layer.name);
                    setDragged(row);
                  }}
                  onDragOver={(event) => {
                    dragOver(event, row);
                  }}
                  onDrop={(event) => {
                    if (!dragged || !drop || !canDropOn(row)) return;
                    event.preventDefault();
                    onMove?.(dragged.layer.id, layer.id, drop.place);
                  }}
                  onDragEnd={() => {
                    setDragged(undefined);
                    setDrop(undefined);
                  }}
                  // How deep the row sits is data.
                  style={{ "--depth": row.depth } as CSSProperties}
                  className={cn(
                    "group/layer relative flex h-menu-item-height cursor-default items-center gap-2 rounded-xs pr-1 pl-depth select-none focus-visible:focus-inside pointer-coarse:h-touch pointer-coarse:gap-1.5 pointer-coarse:pr-0",
                    selected
                      ? "bg-brand-subtle text-strong"
                      : "hover:bg-state-hover",
                  )}
                >
                  {drop?.id === layer.id && dragged ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-x-0 h-0.5 bg-focus-ring",
                        drop.place === "before" ? "top-0" : "bottom-0",
                      )}
                    />
                  ) : null}
                  {group ? (
                    // The keyboard uses the arrow keys; this is for a pointer.
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`${row.open ? "Collapse" : "Expand"} ${layer.name}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        // While searching, every group stays open.
                        if (q === "") toggle(layer.id);
                        focusRow(layer.id);
                      }}
                      aria-disabled={q === "" ? undefined : true}
                      className="grid size-icon-md shrink-0 cursor-pointer place-items-center rounded-xs text-muted touch-area aria-disabled:cursor-default"
                    >
                      <Icon
                        icon={ChevronDown}
                        size="sm"
                        className={cn(
                          "transition-transform",
                          !row.open && "-rotate-90",
                        )}
                      />
                    </button>
                  ) : (
                    <span className="size-icon-md shrink-0" />
                  )}
                  <LayerSwatch
                    {...layer.swatch}
                    className={layer.hidden ? "opacity-disabled" : undefined}
                  />
                  {renaming === layer.id ? (
                    <Rename
                      name={layer.name}
                      onDone={(name, refocus) => {
                        setRenaming(undefined);
                        if (name && name !== layer.name)
                          onRename?.(layer.id, name);
                        if (refocus) focusRow(layer.id);
                      }}
                    />
                  ) : (
                    <span
                      onDoubleClick={() => {
                        if (onRename) setRenaming(layer.id);
                      }}
                      className={cn(
                        "min-w-0 flex-1 truncate",
                        layer.hidden && "text-muted",
                      )}
                    >
                      {layer.name}
                    </span>
                  )}
                  {/* The space keeps the name and the count two words. */}{" "}
                  {layer.count === undefined ? null : (
                    <span className="text-xs text-muted tabular-nums">
                      {layer.count}
                    </span>
                  )}
                  <RowToggle
                    label={`Lock ${layer.name}`}
                    pressed={layer.locked ?? false}
                    on={Lock}
                    off={LockOpen}
                    shown={selected}
                    onPressedChange={(next) => {
                      onLockedChange(layer.id, next);
                      focusRow(layer.id);
                    }}
                  />
                  <RowToggle
                    label={`Hide ${layer.name}`}
                    pressed={layer.hidden ?? false}
                    on={EyeOff}
                    off={Eye}
                    shown={selected}
                    onPressedChange={(next) => {
                      onHiddenChange(layer.id, next);
                      focusRow(layer.id);
                    }}
                  />
                </div>
              );
            })}
          </TooltipProvider>
        </div>
      )}
    </section>
  );
}

interface RowToggleProps {
  label: string;
  pressed: boolean;
  on: LucideIcon;
  off: LucideIcon;
  shown: boolean;
  onPressedChange: (pressed: boolean) => void;
}

/** Hide or lock. It shows on hover, focus and selection, and always while on. */
function RowToggle({
  label,
  pressed,
  on,
  off,
  shown,
  onPressedChange,
}: RowToggleProps) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={label}
        aria-pressed={pressed}
        onClick={(event) => {
          event.stopPropagation();
          onPressedChange(!pressed);
        }}
        className={cn(
          "grid size-control-xs shrink-0 cursor-pointer place-items-center rounded-xs text-muted hover:bg-state-hover hover:text-strong pointer-coarse:-ml-1.5 pointer-coarse:size-touch",
          !pressed &&
            !shown &&
            "opacity-0 group-focus-within/layer:opacity-100 group-hover/layer:opacity-100 pointer-coarse:opacity-100",
        )}
      >
        <Icon icon={pressed ? on : off} size="sm" />
      </button>
    </Tooltip>
  );
}

/** The name as a field: Enter or leaving it saves, Escape doesn't. */
function Rename({
  name,
  onDone,
}: {
  name: string;
  onDone: (name: string | undefined, refocus: boolean) => void;
}) {
  const [text, setText] = useState(name);
  const input = useRef<HTMLInputElement>(null);
  // Enter and Escape take the field away, which also blurs it.
  const done = useRef(false);
  useEffect(() => {
    input.current?.select();
  }, []);
  const finish = (next: string | undefined, refocus: boolean) => {
    if (done.current) return;
    done.current = true;
    onDone(next?.trim(), refocus);
  };
  useEscapeToClose(true, () => {
    finish(undefined, true);
  });
  return (
    <Input
      ref={input}
      size="sm"
      aria-label={`Rename ${name}`}
      value={text}
      className="h-control-xs min-w-0 flex-1 px-1"
      onChange={(event) => {
        setText(event.target.value);
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
      onBlur={() => {
        finish(text, false);
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter") finish(text, true);
      }}
    />
  );
}
