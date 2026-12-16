"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  ChevronRight,
  CircleAlert,
  CornerDownLeft,
  LifeBuoy,
  type LucideIcon,
  Search,
} from "lucide-react";
import { Dialog as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { useEscapeToClose } from "../../lib/use-escape-to-close.ts";
import { scrimClasses } from "../../lib/floating.ts";
import { Highlighted } from "../../lib/highlighted.tsx";
import { useLasting } from "../../lib/use-lasting.ts";
import { buttonVariants } from "../Button/button-variants.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import { Spinner } from "../Spinner/Spinner.tsx";

/** What an action still has to ask: a text, or one of a few items. */
export interface CommandStep {
  /** Shown before the field as where you are: "Rename Pavagada Phase 2". */
  label: string;
  /** What to type: "New name". */
  placeholder?: string;
  /** The text to start from. */
  defaultValue?: string;
  /** The items to choose from, such as folders. */
  items?: CommandItem[];
  /** Asks for a text instead: called with it on Enter. */
  onSubmit?: (text: string) => void;
  /** The one row of a text step. Default "<label>: <text>". */
  submitLabel?: (text: string) => string;
}

export interface CommandItem {
  id: string;
  /** A name, or a verb and its object: "Export Pavagada Phase 2 as PDF". */
  label: string;
  /** A second line: the place, the size, when it was edited. */
  meta?: ReactNode;
  icon: LucideIcon;
  /** The keys that do the same from the page, as a Mac prints them: "⌘E", or "G B" for one after the other. */
  shortcut?: string;
  /** Other words that find it. */
  keywords?: string;
  /** Where it goes. ⌘Enter opens it in a new tab. */
  href?: string;
  /** What it does. With an `href`, use it to open the page with your router. */
  onSelect?: () => void;
  /** It needs an answer first: the palette asks, then closes. */
  step?: CommandStep;
}

export interface CommandGroup {
  /** "Projects", "Actions", "Go to". */
  label: string;
  items: CommandItem[];
  /** The last row of a long group. Default "Show all <count>". */
  showAllLabel?: (count: number) => string;
  /**
   * A server is looking for this group's items. What it found last time stays,
   * dimmed and usable, until you pass the new items.
   */
  loading?: boolean;
  /** Beside the group's name while it loads. Default "Searching…". */
  loadingLabel?: string;
  /** The search failed: "Couldn't search projects". The other groups still work. */
  error?: string;
  /** Called to search again, from the row that shows the `error`. */
  onRetry?: () => void;
  /** Default "Try again". */
  retryLabel?: string;
}

export interface CommandPaletteProps {
  open: boolean;
  /** Called to open it too: ⌘K, or Ctrl K, anywhere on the page. */
  onOpenChange: (open: boolean) => void;
  /** Everything that can be found, in the order to show: projects, actions, pages. */
  groups: CommandGroup[];
  /** Shown before anything is typed: the last five opened, then actions for this screen. */
  suggestions?: CommandGroup[];
  /** Called with what is typed, for results that come from a server. */
  onQueryChange?: (query: string) => void;
  /** Which items match. Default: the label, meta or keywords contain every word. */
  filter?: (item: CommandItem, query: string) => boolean;
  /** Adds a row to search the help centre when nothing matches. */
  onSearchHelp?: (query: string) => void;
  /** Stop listening for ⌘K. */
  shortcut?: boolean;
  /** Names the palette. Default "Command palette". */
  label?: string;
  /** Names and fills the empty field. Default "Search projects, pages and actions". */
  placeholder?: string;
  /** Default "No matches for “<query>”". */
  emptyLabel?: (query: string) => string;
  /** Default "Search help for “<query>”". */
  searchHelpLabel?: (query: string) => string;
}

/** A group shows this many before "Show all". */
const LIMIT = 5;

/** A search that answers within this many milliseconds shows no sign of loading. */
const QUICK = 150;

function matches(item: CommandItem, query: string): boolean {
  const meta = typeof item.meta === "string" ? item.meta : "";
  const text = `${item.label} ${meta} ${item.keywords ?? ""}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

/** Names that start with the query come first; the rest keep their order. */
function ranked(items: CommandItem[], query: string): CommandItem[] {
  const q = query.toLowerCase();
  const starts = (i: CommandItem) => i.label.toLowerCase().startsWith(q);
  return [...items.filter(starts), ...items.filter((i) => !starts(i))];
}

interface Row {
  key: string;
  item: CommandItem;
  run: (newTab: boolean) => void;
  /** Found by the last search, not this one. */
  stale?: boolean;
  /** The row says a search failed, and this runs it again. */
  retryLabel?: string;
}

/** The address in full, or nothing if it isn't a web page (`javascript:`). */
function webAddress(href: string | undefined): string | undefined {
  if (!href || !URL.canParse(href, window.location.href)) return undefined;
  const url = new URL(href, window.location.href);
  return /^https?:$/.test(url.protocol) ? url.href : undefined;
}

/**
 * One box to jump to any project or page and run any action, opened with ⌘K
 * or from the top bar's search. Arrow keys move, Enter runs the row, ⌘Enter
 * opens it in a new tab, Escape closes. An action that needs an answer asks
 * for it in the same field.
 */
export function CommandPalette({
  open,
  onOpenChange,
  shortcut = true,
  label = "Command palette",
  ...props
}: CommandPaletteProps) {
  const toggle = useRef<() => void>(undefined);
  useEffect(() => {
    toggle.current = () => {
      onOpenChange(!open);
    };
  });
  useEffect(() => {
    if (!shortcut) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const mod = event.metaKey !== event.ctrlKey;
      if (!mod || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      // Held down, it would open and close again and again.
      if (event.repeat) return;
      toggle.current?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [shortcut]);
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay
          className={cn(
            scrimClasses,
            "flex flex-col items-center overflow-hidden tablet:px-4",
          )}
        >
          {/* From tablet it sits in the upper third, and doesn't move as results change. */}
          <span className="hidden h-1/6 shrink-0 tablet:block" />
          <Primitive.Content
            aria-describedby={undefined}
            className={cn(
              "flex w-full flex-col overflow-hidden rounded-b-lg bg-surface-overlay font-sans text-md text-default shadow-xl outline-hidden",
              "tablet:max-w-command-palette-width tablet:rounded-lg tablet:border tablet:border-elevated",
              "animate-dialog data-[state=closed]:animate-exit motion-reduce:animate-fade",
            )}
          >
            <Primitive.Title className="sr-only">{label}</Primitive.Title>
            {/* Mounted afresh each time, so it opens empty. */}
            <Palette
              {...props}
              shortcut={shortcut}
              close={() => {
                onOpenChange(false);
              }}
            />
          </Primitive.Content>
        </Primitive.Overlay>
      </Primitive.Portal>
    </Primitive.Root>
  );
}

function Palette({
  groups,
  suggestions,
  onQueryChange,
  filter = matches,
  onSearchHelp,
  placeholder = "Search projects, pages and actions",
  emptyLabel = (query) => `No matches for “${query}”`,
  searchHelpLabel = (query) => `Search help for “${query}”`,
  shortcut,
  close,
}: Omit<CommandPaletteProps, "open" | "onOpenChange" | "label"> & {
  close: () => void;
}) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQueryState] = useState("");
  const [active, setActive] = useState(0);
  const [step, setStep] = useState<CommandStep>();
  const [whole, setWhole] = useState<string[]>([]);
  const q = query.trim();
  const loading = !step && q !== "" && groups.some((g) => g.loading);
  const waiting = useLasting(loading, QUICK);

  /** The last search the app was told of. It hears when that is gone, too. */
  const told = useRef("");
  const tell = (next: string) => {
    if (next === told.current) return;
    told.current = next;
    onQueryChange?.(next);
  };
  const forget = useRef<() => void>(undefined);
  useEffect(() => {
    forget.current = () => {
      tell("");
    };
  });
  useEffect(
    () => () => {
      forget.current?.();
    },
    [],
  );
  const setQuery = (next: string) => {
    setQueryState(next);
    setActive(0);
    if (!step) tell(next);
  };
  const enter = (next: CommandStep | undefined) => {
    tell("");
    setStep(next);
    setQueryState(next?.defaultValue ?? "");
    setActive(0);
  };

  const rowFor = (key: string, item: CommandItem): Row => ({
    key,
    item,
    run: (newTab) => {
      if (item.step) {
        enter(item.step);
        return;
      }
      const href = webAddress(item.href);
      if (newTab && href) window.open(href, "_blank", "noopener");
      else if (item.onSelect) item.onSelect();
      else if (href) window.location.assign(href);
      close();
    },
  });

  // What to show: the groups' rows, then one flat list for the arrow keys.
  const sections: { label?: string; status?: string; rows: Row[] }[] = [];
  if (step?.onSubmit) {
    const { onSubmit, submitLabel } = step;
    if (q)
      sections.push({
        rows: [
          {
            key: "submit",
            item: {
              id: "submit",
              label: submitLabel ? submitLabel(q) : `${step.label}: ${q}`,
              icon: CornerDownLeft,
            },
            run: () => {
              onSubmit(q);
              close();
            },
          },
        ],
      });
  } else {
    const source: CommandGroup[] = step
      ? [{ label: "", items: step.items ?? [] }]
      : q
        ? groups
        : (suggestions ?? groups);
    for (const group of source) {
      const { loadingLabel = "Searching…", retryLabel = "Try again" } = group;
      // The last search's items don't have to match this one. They stay where
      // they are until the answer comes.
      const last = q !== "" && group.loading === true;
      const found =
        q && !last
          ? ranked(
              group.items.filter((i) => filter(i, q)),
              q,
            )
          : group.items;
      const error = q && !last ? group.error : undefined;
      const status = last && waiting ? loadingLabel : undefined;
      if (found.length === 0 && !error && !status) continue;
      const all = step !== undefined || whole.includes(group.label);
      const rows = (all ? found : found.slice(0, LIMIT)).map((item): Row => ({
        ...rowFor(`${group.label}/${item.id}`, item),
        stale: status !== undefined,
      }));
      if (error)
        rows.unshift({
          key: `${group.label}/error`,
          item: { id: "error", label: error, icon: CircleAlert },
          run: () => {
            group.onRetry?.();
          },
          retryLabel,
        });
      if (rows.length < found.length) {
        const { showAllLabel = (n: number) => `Show all ${String(n)}` } = group;
        rows.push({
          key: `${group.label}/all`,
          item: {
            id: "all",
            label: showAllLabel(found.length),
            icon: ChevronRight,
          },
          run: () => {
            setWhole([...whole, group.label]);
          },
        });
      }
      sections.push({ label: group.label, status, rows });
    }
  }
  const empty =
    sections.length === 0 && q !== "" && !step?.onSubmit && !loading;
  const news = empty
    ? emptyLabel(q)
    : sections
        .flatMap((s) => [
          s.status,
          ...s.rows.map((r) => (r.retryLabel ? r.item.label : undefined)),
        ])
        .find((text) => text !== undefined);
  if (empty && onSearchHelp && !step)
    sections.push({
      rows: [
        {
          key: "help",
          item: { id: "help", label: searchHelpLabel(q), icon: LifeBuoy },
          run: () => {
            onSearchHelp(q);
            close();
          },
        },
      ],
    });
  const rows = sections.flatMap((s) => s.rows);
  const at = Math.min(active, Math.max(rows.length - 1, 0));
  const rowId = (index: number) => `${id}-${String(index)}`;

  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [at]);
  // Escape goes one step back, then out.
  useEscapeToClose(step !== undefined, () => {
    enter(undefined);
  });
  // A step that starts from a text starts with it selected.
  useEffect(() => {
    if (step?.defaultValue) input.current?.select();
  }, [step]);

  function handleKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const last = Math.max(rows.length - 1, 0);
    const act = () => {
      switch (event.key) {
        case "ArrowDown":
          setActive(at === last ? 0 : at + 1);
          return true;
        case "ArrowUp":
          setActive(at === 0 ? last : at - 1);
          return true;
        case "Enter":
          rows[at]?.run(event.metaKey || event.ctrlKey);
          return true;
        case "Backspace":
          if (!step || query !== "") return false;
          enter(undefined);
          return true;
        default:
          return false;
      }
    };
    if (act()) event.preventDefault();
  }

  let index = -1;
  return (
    <>
      <div className="flex h-control-xl shrink-0 items-center gap-3 border-b border-default px-4">
        <Icon icon={Search} size="lg" className="shrink-0 text-muted" />
        {step ? (
          <span
            id={`${id}-step`}
            className="max-w-1/2 shrink-0 truncate text-lg text-muted"
          >
            {step.label} <span aria-hidden="true">/</span>
          </span>
        ) : null}
        <input
          ref={input}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-expanded={rows.length > 0}
          aria-busy={waiting || undefined}
          aria-controls={`${id}-list`}
          aria-activedescendant={rows.length > 0 ? rowId(at) : undefined}
          aria-autocomplete="list"
          aria-label={step ? (step.placeholder ?? step.label) : placeholder}
          aria-describedby={step ? `${id}-step` : undefined}
          placeholder={step ? step.placeholder : placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          onKeyDown={handleKeys}
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-lg text-strong outline-hidden placeholder:text-placeholder"
        />
        {waiting ? <Spinner size="sm" aria-hidden="true" /> : null}
        <KeyHint keys="Esc" />
      </div>
      {empty ? (
        <p className="px-4 pt-4 pb-2 text-md text-muted">{emptyLabel(q)}</p>
      ) : null}
      <span role="status" className="sr-only">
        {news}
      </span>
      <div
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={step ? step.label : placeholder}
        className={cn(
          "max-h-panel-list-max-height overflow-y-auto",
          rows.length > 0 && "px-2 pt-1 pb-2",
        )}
      >
        {sections.map((section, place) => {
          const heading = section.label
            ? `${id}-group-${String(place)}`
            : undefined;
          const options = section.rows.map((row) => {
            index += 1;
            const here = index;
            return (
              <PaletteRow
                key={row.key}
                id={rowId(here)}
                item={row.item}
                query={step?.onSubmit ? "" : q}
                active={here === at}
                stale={row.stale}
                retryLabel={row.retryLabel}
                onPoint={() => {
                  setActive(here);
                }}
                onRun={row.run}
              />
            );
          });
          return heading ? (
            <div key={heading} role="group" aria-labelledby={heading}>
              <div
                role="presentation"
                className="px-2 pt-2 pb-1 text-section-label text-muted"
              >
                <span id={heading}>{section.label}</span>
                {section.status ? (
                  // Announced by the status line above: a list can't hold one.
                  <span aria-hidden="true" className="ml-2 font-regular">
                    {section.status}
                  </span>
                ) : null}
              </div>
              {options}
            </div>
          ) : (
            options
          );
        })}
      </div>
      <div
        aria-hidden="true"
        className="hidden gap-4 border-t border-default bg-subtle px-4 py-2 text-xs text-muted tablet:flex pointer-coarse:hidden"
      >
        <span>
          <Shortcut keys="↑↓" /> move
        </span>
        <span>
          <Shortcut keys="↵" /> open
        </span>
        <span>
          <Shortcut keys="⌘↵" /> open in new tab
        </span>
        {shortcut ? (
          <span className="ml-auto">
            <Shortcut keys="⌘K" /> anywhere
          </span>
        ) : null}
      </div>
    </>
  );
}

/** Keys, for people who have a keyboard. */
function KeyHint({ keys }: { keys: string }) {
  return (
    <Shortcut
      keys={keys}
      aria-hidden="true"
      className="hidden tablet:inline-flex pointer-coarse:hidden"
    />
  );
}

function PaletteRow({
  id,
  item,
  query,
  active,
  stale = false,
  retryLabel,
  onPoint,
  onRun,
}: {
  id: string;
  item: CommandItem;
  query: string;
  active: boolean;
  stale?: boolean;
  retryLabel?: string;
  onPoint: () => void;
  onRun: (newTab: boolean) => void;
}) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      onPointerMove={() => {
        if (!active) onPoint();
      }}
      onMouseDown={(event) => {
        // The field keeps the focus.
        event.preventDefault();
      }}
      onClick={(event) => {
        onRun(event.metaKey || event.ctrlKey);
      }}
      className={cn(
        "flex min-h-control-lg cursor-pointer items-center gap-3 rounded-sm px-2 text-default select-none pointer-coarse:min-h-touch",
        active && "bg-brand-subtle",
      )}
    >
      <Icon
        icon={item.icon}
        className={cn(
          "shrink-0",
          retryLabel
            ? "text-danger"
            : active
              ? "text-brand-text"
              : "text-muted",
        )}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            "truncate",
            retryLabel
              ? "text-danger"
              : cn("font-medium", stale ? "text-muted" : "text-strong"),
          )}
        >
          <Highlighted label={item.label} query={query} />
        </span>
        {item.meta === undefined ? null : (
          <>
            {" "}
            <span className="truncate text-sm text-muted">{item.meta}</span>
          </>
        )}
      </span>
      {retryLabel ? (
        <>
          {" "}
          <span className={buttonVariants({ variant: "ghost", size: "sm" })}>
            {retryLabel}
          </span>
        </>
      ) : item.shortcut ? (
        <KeyHint keys={item.shortcut} />
      ) : active ? (
        <KeyHint keys="↵" />
      ) : null}
    </div>
  );
}
