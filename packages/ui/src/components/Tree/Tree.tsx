"use client";

import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { CheckboxMark } from "../CheckboxMark/CheckboxMark.tsx";
import { Icon } from "../Icon/Icon.tsx";

export interface TreeNode {
  /** Unique in the whole tree. */
  id: string;
  label: string;
  icon?: LucideIcon;
  /** The icon while its children show, such as an open folder. */
  openIcon?: LucideIcon;
  /** A count or a size, at the row's end. */
  meta?: ReactNode;
  /** What is inside. Leave it out, with `lazy`, until it is loaded. */
  children?: TreeNode[];
  /** It has children that aren't loaded yet. Load them when it opens. */
  lazy?: boolean;
}

export interface TreeProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "onSelect"
> {
  /** Names the tree: "Project files". */
  "aria-label"?: string;
  nodes: TreeNode[];
  /** The open parents, for a controlled tree. */
  expandedIds?: string[];
  /** The parents open at first. */
  defaultExpandedIds?: string[];
  /** Called with every open parent. Load a `lazy` one's children here. */
  onExpandedChange?: (ids: string[]) => void;
  /** The item that is open on the page. */
  selectedId?: string;
  /** Open an item: a click, or Enter. A parent opens and closes as well. */
  onSelect?: (id: string) => void;
  /**
   * Chosen items with nothing inside them. Passing it adds checkboxes. A `lazy`
   * parent chosen before its children have loaded is in here itself, and stands
   * for all of them.
   */
  checkedIds?: string[];
  /** Called with every chosen item that has nothing inside it. */
  onCheckedChange?: (ids: string[]) => void;
  /** The caret's name. Default "Expand <label>" or "Collapse <label>". */
  caretLabel?: (label: string, open: boolean) => string;
}

interface Row {
  node: TreeNode;
  depth: number;
  parent: string | undefined;
  position: number;
  of: number;
  group: boolean;
  open: boolean;
}

function rowsOf(
  nodes: TreeNode[],
  isOpen: (id: string) => boolean,
  depth = 0,
  parent?: string,
): Row[] {
  return nodes.flatMap((node, index) => {
    const group = node.lazy === true || (node.children?.length ?? 0) > 0;
    const open = group && isOpen(node.id);
    const row: Row = {
      node,
      depth,
      parent,
      position: index + 1,
      of: nodes.length,
      group,
      open,
    };
    return open
      ? [row, ...rowsOf(node.children ?? [], isOpen, depth + 1, node.id)]
      : [row];
  });
}

/** Everything in it that has nothing inside: what a checkbox stands for. */
const leavesOf = (node: TreeNode): string[] =>
  node.children?.length ? node.children.flatMap(leavesOf) : [node.id];

/**
 * The chosen items that have nothing inside. A `lazy` parent chosen before its
 * children were there stands for all of them.
 */
function chosenIn(nodes: TreeNode[], ids: string[]): string[] {
  const covered = (list: TreeNode[]): TreeNode[] =>
    list.flatMap((n) =>
      n.children?.length
        ? ids.includes(n.id)
          ? [n]
          : covered(n.children)
        : [],
    );
  const parents = covered(nodes);
  if (parents.length === 0) return ids;
  const gone = parents.map((n) => n.id);
  return [
    ...new Set([
      ...ids.filter((id) => !gone.includes(id)),
      ...parents.flatMap(leavesOf),
    ]),
  ];
}

/** Letters typed within this time of each other are one word. */
const TYPING = 500;

/**
 * Nested items to browse, such as a project's files, or to choose from, such
 * as what goes into an export. Arrow keys move, open and close; typing jumps
 * to a name. Beyond four levels, use a `Breadcrumb` and a list.
 */
export function Tree({
  nodes,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedChange,
  selectedId,
  onSelect,
  checkedIds,
  onCheckedChange,
  caretLabel = (label, open) => `${open ? "Collapse" : "Expand"} ${label}`,
  className,
  ref,
  ...props
}: TreeProps) {
  const tree = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs<HTMLDivElement>(tree, ref);
  const [inner, setInner] = useState(defaultExpandedIds);
  const [visited, setVisited] = useState<string>();
  const expanded = expandedIds ?? inner;
  const rows = rowsOf(nodes, (id) => expanded.includes(id));
  const choosing = checkedIds !== undefined;
  const chosen = chosenIn(nodes, checkedIds ?? []);
  const stop =
    [visited, selectedId].find((id) => rows.some((r) => r.node.id === id)) ??
    rows[0]?.node.id;

  const typed = useRef("");
  const timer = useRef<number>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const focusRow = (row: Row | undefined) => {
    if (!row) return;
    tree.current
      ?.querySelector<HTMLElement>(`[data-node="${CSS.escape(row.node.id)}"]`)
      ?.focus();
  };
  const toggle = ({ node, open }: Row) => {
    const next = open
      ? expanded.filter((id) => id !== node.id)
      : [...expanded, node.id];
    if (expandedIds === undefined) setInner(next);
    onExpandedChange?.(next);
  };
  const stateOf = (node: TreeNode): boolean | "mixed" => {
    const leaves = leavesOf(node);
    const on = leaves.filter((id) => chosen.includes(id)).length;
    return on === leaves.length ? true : on > 0 ? "mixed" : false;
  };
  const use = (row: Row) => {
    if (!choosing) {
      onSelect?.(row.node.id);
      if (row.group) toggle(row);
      return;
    }
    const leaves = leavesOf(row.node);
    const others = chosen.filter((id) => !leaves.includes(id));
    onCheckedChange?.(
      stateOf(row.node) === true ? others : [...others, ...leaves],
    );
  };
  const jump = (letter: string, from: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      typed.current = "";
    }, TYPING);
    typed.current += letter.toLowerCase();
    // One letter goes on to the next match; more narrow the one it is on.
    const start = typed.current.length === 1 ? from + 1 : from;
    const order = [...rows.slice(start), ...rows.slice(0, start)];
    focusRow(
      order.find((r) => r.node.label.toLowerCase().startsWith(typed.current)),
    );
  };

  function handleKeys(event: KeyboardEvent<HTMLDivElement>, row: Row) {
    if (event.target !== event.currentTarget) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const at = rows.indexOf(row);
    const act = () => {
      switch (event.key) {
        case "ArrowDown":
          focusRow(rows[at + 1]);
          return true;
        case "ArrowUp":
          focusRow(rows[at - 1]);
          return true;
        case "ArrowRight":
          if (row.group && !row.open) toggle(row);
          else if (row.open && rows[at + 1]?.parent === row.node.id)
            focusRow(rows[at + 1]);
          return true;
        case "ArrowLeft":
          if (row.open) toggle(row);
          else focusRow(rows.find((r) => r.node.id === row.parent));
          return true;
        case "Home":
          focusRow(rows[0]);
          return true;
        case "End":
          focusRow(rows.at(-1));
          return true;
        case "Enter":
          use(row);
          return true;
        case " ":
          if (typed.current) jump(" ", at);
          else use(row);
          return true;
        default:
          if (event.key.length !== 1) return false;
          jump(event.key, at);
          return true;
      }
    };
    if (act()) event.preventDefault();
  }

  return (
    <div
      ref={merged}
      role="tree"
      aria-multiselectable={choosing || undefined}
      className={cn("grid gap-0.5 font-sans text-md text-default", className)}
      {...props}
    >
      {rows.map((row) => {
        const { node, group, open } = row;
        const checked = choosing ? stateOf(node) : undefined;
        const selected = !choosing && node.id === selectedId;
        const loading = open && node.lazy === true && !node.children;
        const icon = open ? (node.openIcon ?? node.icon) : node.icon;
        return (
          <div
            key={node.id}
            role="treeitem"
            data-node={node.id}
            aria-level={row.depth + 1}
            aria-posinset={row.position}
            aria-setsize={row.of}
            aria-expanded={group ? open : undefined}
            aria-selected={choosing ? undefined : selected}
            aria-checked={checked}
            aria-busy={loading || undefined}
            tabIndex={node.id === stop ? 0 : -1}
            onFocus={() => {
              setVisited(node.id);
            }}
            onClick={() => {
              use(row);
            }}
            onKeyDown={(event) => {
              handleKeys(event, row);
            }}
            // How deep the row sits is data.
            style={{ "--depth": row.depth } as CSSProperties}
            className={cn(
              "flex h-menu-item-height min-w-0 cursor-default items-center gap-1.5 rounded-xs pr-2 pl-depth select-none focus-visible:focus-inside pointer-coarse:h-touch",
              selected ? "bg-brand-subtle text-strong" : "hover:bg-state-hover",
            )}
          >
            {loading ? (
              <span
                aria-hidden="true"
                className="grid size-icon-md shrink-0 place-items-center"
              >
                <span className="size-icon-sm animate-spinner spinner-track motion-reduce:animation-reduced" />
              </span>
            ) : group ? (
              // The keyboard uses the arrow keys; this is for a pointer.
              <span
                aria-hidden="true"
                title={caretLabel(node.label, open)}
                onClick={(event) => {
                  event.stopPropagation();
                  toggle(row);
                }}
                className="grid size-icon-md shrink-0 cursor-pointer place-items-center rounded-xs text-muted touch-area"
              >
                <Icon
                  icon={ChevronDown}
                  size="sm"
                  className={cn("transition-transform", !open && "-rotate-90")}
                />
              </span>
            ) : (
              <span className="size-icon-md shrink-0" />
            )}
            {checked === undefined ? null : (
              <CheckboxMark
                checked={checked === true}
                indeterminate={checked === "mixed"}
              />
            )}
            {icon ? (
              <Icon
                icon={icon}
                className={cn(
                  "shrink-0",
                  selected ? "text-brand-text" : "text-muted",
                )}
              />
            ) : null}
            <span className="min-w-0 flex-1 truncate">{node.label}</span>{" "}
            {node.meta === undefined ? null : (
              <span className="shrink-0 text-xs text-muted tabular-nums">
                {node.meta}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
