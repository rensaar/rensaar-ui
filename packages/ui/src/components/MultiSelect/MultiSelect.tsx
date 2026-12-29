"use client";

import {
  type AriaAttributes,
  type ChangeEvent,
  type FocusEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useCombobox,
  type UseComboboxState,
  type UseComboboxStateChangeOptions,
} from "downshift";
import { ChevronsUpDown, CircleAlert, Plus } from "lucide-react";
import { Dialog, Popover } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { useEscapeToClose } from "../../lib/use-escape-to-close.ts";
import { announce, useTypedEarly } from "../../lib/use-typed-early.ts";
import { FloatingContent, FloatingRoot } from "../../lib/floating-popover.tsx";
import { Highlighted } from "../../lib/highlighted.tsx";
import { touchQuery } from "../../lib/media.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { RemoveButton } from "../RemoveButton/RemoveButton.tsx";
import { SheetContent, SheetFooter, SheetHeader } from "../../lib/sheet.tsx";
import { useMedia } from "../../lib/use-media.ts";
import { buttonVariants } from "../Button/button-variants.ts";
import { Button } from "../Button/Button.tsx";
import { CheckboxMark } from "../CheckboxMark/CheckboxMark.tsx";
import { type ComboboxOption, matchesLabel } from "../Combobox/Combobox.tsx";
import {
  emptyClasses,
  listClasses,
  naming,
  sheetPosition,
} from "../Combobox/parts.ts";
import { fieldProps, joinIds, useField } from "../Field/field-context.ts";
import { Icon } from "../Icon/Icon.tsx";
import {
  bareInputClasses,
  fieldBoxClasses,
  fieldClasses,
  type FieldSize,
  fieldSizes,
} from "../Input/control-classes.ts";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import { OptionChecklist } from "./OptionChecklist.tsx";
import { type ListNews, ListStatus } from "./parts.tsx";
import { type LoadOptions, useServerOptions } from "./use-server-options.ts";

/** One choice: a value and its name, as in a `Combobox`. */
export interface MultiSelectOption extends ComboboxOption {
  /** Shown at the row's end, such as how many projects it has. */
  meta?: ReactNode;
}

export interface MultiSelectProps {
  /**
   * Every choice, in the order to list them. With `loadOptions`: the ones to
   * show before anything is typed, and those of the values already chosen.
   */
  options: MultiSelectOption[];
  /** The chosen values, for a controlled field. */
  values?: string[];
  /** The starting values, for an uncontrolled field. */
  defaultValues?: string[];
  /** Called with every chosen value, in the order they were chosen. */
  onValuesChange?: (values: string[]) => void;
  /**
   * Shows a first row that chooses everything, or clears it, under this name:
   * "All regions". With a mouse and keyboard only, and not with `max` or
   * `loadOptions`.
   */
  allLabel?: string;
  /**
   * People can add a value that isn't in the list: what they type becomes the
   * value and its label.
   */
  creatable?: boolean;
  /** The row that adds it. Default "Create “<text>”". */
  createLabel?: (text: string) => ReactNode;
  /** How many can be chosen. At the limit the other options are disabled, and the list says why. */
  max?: number;
  /** What to do at the limit. Default "You can choose up to <max>. Remove one to choose another." */
  limitText?: (max: number) => ReactNode;
  /**
   * Finds the options on a server, from two letters on, once typing stops. The
   * choices stay, whatever a later search finds.
   */
  loadOptions?: LoadOptions;
  /** Shown while it looks. Default "Searching…". */
  loadingText?: ReactNode;
  /** Shown when it fails: "Couldn't load people." Default "Couldn't load options." */
  errorText?: ReactNode;
  /** Searches again after that. Default "Try again". */
  retryLabel?: string;
  /**
   * `tags` (the default) shows each choice in the field; `summary` only says
   * how many, in one line, for a toolbar or a filter. On touch it is always
   * the summary.
   */
  display?: "tags" | "summary";
  /** The summary's size. `sm` only in toolbars and filters. */
  size?: FieldSize;
  /** Shown while nothing is chosen, and after the tags: "Add a region". */
  placeholder?: string;
  /** Names the search in the sheet or popover: "Find a region". */
  searchLabel?: string;
  /** Shown when nothing matches what was typed; say what to try. Default "No matches". */
  emptyText?: ReactNode | ((query: string) => ReactNode);
  /** Which options match what was typed. Default: the label contains it. */
  filter?: (option: MultiSelectOption, query: string) => boolean;
  /** Each tag's remove button name. Default "Remove <label>". */
  removeLabel?: (label: string) => string;
  /** The summary. Default "<count> selected". */
  countLabel?: (count: number) => string;
  /** What stands for the tags that don't fit on two lines. Default "+<count> more". */
  moreLabel?: (count: number) => string;
  /** The `allLabel` row's count, and the label's with `max`. Default "<count> of <total>". */
  ofTotalLabel?: (count: number, total: number) => string;
  /** The sheet's button that clears the choices. Default "Clear". */
  clearLabel?: string;
  /** The sheet's button that closes it. Default "Done". */
  doneLabel?: string;
  /** In a form, each chosen value is sent under this name. */
  name?: string;
  form?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  /** The input, or the summary's button. */
  ref?: Ref<HTMLElement>;
}

/** What both layouts need, already worked out. */
interface LayoutProps {
  own: Omit<MultiSelectProps, "emptyText"> & { emptyText: ReactNode };
  chosen: MultiSelectOption[];
  commit: (next: MultiSelectOption[]) => void;
  query: string;
  setQuery: (query: string) => void;
  news: ListNews;
  /** Too little is typed to search for, so an empty list is no news. */
  quiet: boolean;
  /** The value that can be added now, if any. */
  creating: string | undefined;
  retry: () => void;
}

const sameText = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

const everything = () => true;

const ofTotal = (count: number, total: number) =>
  `${String(count)} of ${String(total)}`;

const defaultCreate = (text: string) => (
  <>
    Create <span className="font-medium text-strong">“{text}”</span>
  </>
);

/**
 * Several values from a list: regions, owners, statuses. With a mouse the
 * field holds each choice as a tag and filters the list as you type. On a
 * touch screen, where a tag's remove button would be too small, it says "3
 * selected" and opens a sheet of checkboxes. Inside a `Field` it takes the
 * field's id, label, description and states; on its own, give it an
 * `aria-label`.
 */
export function MultiSelect(props: MultiSelectProps) {
  const {
    options,
    values,
    defaultValues = [],
    onValuesChange,
    creatable = false,
    max,
    limitText = (n: number) =>
      `You can choose up to ${String(n)}. Remove one to choose another.`,
    loadOptions,
    loadingText = "Searching…",
    errorText = "Couldn't load options.",
    emptyText = "No matches",
    ofTotalLabel = ofTotal,
  } = props;
  const touch = useMedia(touchQuery);
  const [inner, setInner] = useState(defaultValues);
  const [query, setQuery] = useState("");
  // What a server found and someone chose, for when it no longer finds it.
  const [remembered, setRemembered] = useState<MultiSelectOption[]>([]);
  const chosenValues = values ?? inner;
  const chosen = useMemo(
    () =>
      chosenValues.flatMap((v) => {
        const listed = options.filter((o) => o.value === v);
        if (listed.length > 0) return listed;
        const picked = remembered.find((o) => o.value === v);
        if (picked) return [picked];
        return creatable ? [{ value: v, label: v }] : [];
      }),
    [chosenValues, options, remembered, creatable],
  );
  const full = max !== undefined && chosen.length >= max;
  const text = query.trim();
  const server = useServerOptions(loadOptions, text);
  const { status } = server;
  const answered = status !== "idle" && server.found !== undefined;
  const listed = useMemo(() => {
    // The chosen ones the app has no option for come last, to be unticked.
    const all = answered
      ? (server.found ?? []).map(
          (o) => chosen.find((c) => c.value === o.value) ?? o,
        )
      : [...options, ...chosen.filter((o) => !options.includes(o))];
    return full
      ? all.map((o) => (chosen.includes(o) ? o : { ...o, disabled: true }))
      : all;
  }, [answered, server.found, options, chosen, full]);
  const creating =
    creatable &&
    text !== "" &&
    !full &&
    (status === "idle" ? loadOptions === undefined : status === "done") &&
    ![...listed, ...chosen].some((o) => sameText(o.label, text))
      ? text
      : undefined;
  const commit = (next: MultiSelectOption[]) => {
    const picked = next.map((o) => o.value);
    // Values without an option, which may still be loading, stay.
    const kept = chosenValues.filter(
      (v) => picked.includes(v) || !chosen.some((o) => o.value === v),
    );
    if (loadOptions) setRemembered(next.filter((o) => !options.includes(o)));
    const nextValues = [...kept, ...picked.filter((v) => !kept.includes(v))];
    if (values === undefined) setInner(nextValues);
    onValuesChange?.(nextValues);
  };
  const summary = touch || props.display === "summary";
  const { name, form, className } = props;
  const field = useField();
  const disabled = props.disabled ?? field?.disabled;
  const setCount = field?.setCount;
  const count =
    max !== undefined && chosen.length > 0
      ? ofTotalLabel(chosen.length, max)
      : undefined;
  useLayoutEffect(() => {
    setCount?.(count);
    return () => setCount?.(undefined);
  }, [setCount, count]);
  const layout: LayoutProps = {
    own: {
      ...props,
      options: listed,
      filter: answered ? everything : props.filter,
      allLabel:
        max === undefined && loadOptions === undefined
          ? props.allLabel
          : undefined,
      emptyText: typeof emptyText === "function" ? emptyText(text) : emptyText,
    },
    chosen,
    commit,
    query,
    setQuery,
    news: {
      note: full ? limitText(max) : undefined,
      searching: status === "loading" ? loadingText : undefined,
      error: status === "failed" ? errorText : undefined,
    },
    quiet: loadOptions !== undefined && status === "idle",
    creating,
    retry: server.retry,
  };
  return (
    <div className={cn("relative", className)}>
      {summary ? (
        <SummaryField {...layout} touch={touch} />
      ) : (
        <TagsField {...layout} />
      )}
      {name
        ? // One entry per chosen value, as a native multiple select sends.
          chosenValues.map((v) => (
            <input
              key={v}
              type="hidden"
              name={name}
              form={form}
              value={v}
              disabled={disabled}
            />
          ))
        : null}
    </div>
  );
}

const toggled = (chosen: MultiSelectOption[], option: MultiSelectOption) =>
  chosen.some((o) => o.value === option.value)
    ? chosen.filter((o) => o.value !== option.value)
    : [...chosen, option];

const defaultCount = (count: number) => `${String(count)} selected`;

/** The row that stands for every option. No real value is this. */
const ALL = "\u0000all";

/** The rows that add what is typed, and search again. */
const CREATE = "\u0000create";
const RETRY = "\u0000retry";

/** Tags in the field, then an input that filters the list under it. */
function TagsField({
  own,
  chosen,
  commit,
  query,
  setQuery,
  news,
  quiet,
  creating,
  retry,
}: LayoutProps) {
  const {
    options,
    allLabel,
    placeholder,
    createLabel = defaultCreate,
    loadOptions,
    retryLabel = "Try again",
    filter = matchesLabel,
    removeLabel = (label: string) => `Remove ${label}`,
    countLabel = defaultCount,
    emptyText,
    moreLabel = (count) => `+${String(count)} more`,
    ofTotalLabel = ofTotal,
    id,
    required,
    onFocus,
    onBlur,
    ref,
  } = own;
  const field = useField();
  const generated = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref as Ref<HTMLInputElement>);
  const box = useRef<HTMLDivElement>(null);
  const state = fieldProps(field, {
    id,
    disabled: own.disabled,
    required,
    "aria-describedby": own["aria-describedby"],
    "aria-invalid": own["aria-invalid"],
  });
  const { disabled } = state;
  const named = naming(
    field?.labelId,
    own["aria-label"],
    own["aria-labelledby"],
  );
  const inputId = state.id ?? `${generated}-input`;
  const countId = `${generated}-count`;
  const fit = useFit(box, chosen);

  const enabled = options.filter((o) => !o.disabled);
  const chosenCount = chosen.length;
  const allChosen =
    enabled.length > 0 && enabled.every((o) => chosen.includes(o));
  const unfiltered = useMemo(
    () => (allLabel ? [{ value: ALL, label: allLabel }, ...options] : options),
    [options, allLabel],
  );
  const failed = news.error !== undefined;
  const shown = useMemo(() => {
    if (failed) return [{ value: RETRY, label: "" }];
    if (query === "") return unfiltered;
    const found = options.filter((o) => filter(o, query));
    return creating === undefined
      ? found
      : [{ value: CREATE, label: creating }, ...found];
  }, [options, unfiltered, query, filter, creating, failed]);
  // What typing highlights, for Enter: the row that adds the text, which is
  // only there when no option has that name; with `creatable`, the option of
  // that name, unless it is chosen already; otherwise the first option that
  // matches and can be chosen. While a server looks, the list is still the last
  // search's, so nothing.
  const offered =
    creating !== undefined || failed
      ? 0
      : query.trim() === "" || news.searching !== undefined
        ? -1
        : own.creatable
          ? shown.findIndex(
              (o) =>
                !o.disabled && !chosen.includes(o) && sameText(o.label, query),
            )
          : shown.findIndex((o) => !o.disabled);
  /** The highlight came from typing, not from the arrow keys. */
  const typed = useRef(false);

  const choose = (option: MultiSelectOption) => {
    if (option.value === RETRY) retry();
    else if (option.value === CREATE)
      commit([...chosen, { value: option.label, label: option.label }]);
    else if (option.value !== ALL) commit(toggled(chosen, option));
    else if (allChosen) commit(chosen.filter((o) => o.disabled));
    else commit([...chosen, ...enabled.filter((o) => !chosen.includes(o))]);
  };

  const {
    isOpen,
    highlightedIndex,
    getInputProps,
    getMenuProps,
    getItemProps,
    openMenu,
    closeMenu,
    setHighlightedIndex,
  } = useCombobox<MultiSelectOption>({
    items: shown,
    itemToString: (o) => o?.label ?? "",
    itemToKey: (o) => o?.value,
    isItemDisabled: (o) => Boolean(o.disabled),
    selectedItem: null,
    inputValue: query,
    inputId,
    menuId: `${generated}-list`,
    stateReducer: (
      before: UseComboboxState<MultiSelectOption>,
      { changes, type }: UseComboboxStateChangeOptions<MultiSelectOption>,
    ) => {
      const enter = type === useCombobox.stateChangeTypes.InputKeyDownEnter;
      if (!enter && type !== useCombobox.stateChangeTypes.ItemClick)
        return changes;
      // With nothing highlighted, Enter does nothing. (downshift would close.)
      if (enter && before.highlightedIndex < 0) return before;
      // Stay open, on the same option, with the query cleared.
      return {
        ...changes,
        isOpen: true,
        highlightedIndex: loadOptions
          ? -1
          : unfiltered.findIndex(
              (o) => o.value === shown[before.highlightedIndex]?.value,
            ),
        inputValue: "",
      };
    },
    onStateChange: ({ type, selectedItem }) => {
      if (
        type === useCombobox.stateChangeTypes.InputKeyDownEnter ||
        type === useCombobox.stateChangeTypes.ItemClick
      ) {
        if (selectedItem) choose(selectedItem);
        if (selectedItem?.value !== RETRY) setQuery("");
      }
    },
  });
  useEscapeToClose(isOpen, closeMenu);
  useTypedEarly(inputId, (el) => {
    // Left already: what was typed only searches, so it is dropped.
    if (el === document.activeElement) announce(el);
  });
  useEffect(() => {
    if (offered >= 0) setHighlightedIndex(offered);
  }, [offered, query, setHighlightedIndex]);
  // Before a search there may be nothing to show, and nothing wrong.
  const isShown =
    isOpen && !(quiet && shown.length === 0 && news.note === undefined);

  return (
    <>
      <div
        ref={box}
        onMouseDown={(event) => {
          // Keeps the focus in the input, so that the list stays open.
          if (event.target !== inputRef.current) event.preventDefault();
        }}
        onClick={(event) => {
          if (disabled || (event.target as Element).closest("button")) return;
          inputRef.current?.focus();
          if (event.target !== inputRef.current) openMenu();
        }}
        className={cn(
          fieldBoxClasses,
          "relative flex min-h-control-md flex-wrap items-center gap-1 py-1 pr-8 pl-1",
          disabled ? "cursor-not-allowed" : "cursor-text",
        )}
      >
        {chosen.map((option, index) => (
          <span
            key={option.value}
            data-tag=""
            aria-disabled={disabled ? true : undefined}
            hidden={index >= fit}
            className={cn(
              "h-tag-height max-w-full items-center gap-1 rounded-xs bg-muted pl-2 text-sm not-[[hidden]]:inline-flex",
              disabled ? "pr-2 text-disabled" : "pr-0.5 text-strong",
            )}
          >
            <span className="truncate">{option.label}</span>
            {disabled ? null : (
              <RemoveButton
                // Backspace and the list do this from the keyboard.
                tabIndex={-1}
                aria-label={removeLabel(option.label)}
                onClick={() => {
                  commit(chosen.filter((o) => o !== option));
                }}
              />
            )}
          </span>
        ))}
        <span
          data-more=""
          hidden={fit >= chosenCount}
          className="px-1 text-sm whitespace-nowrap text-muted"
        >
          {moreLabel(chosenCount - fit)}
        </span>
        <input
          {...getInputProps({
            ...state,
            ...named,
            id: inputId,
            ref: mergedRef,
            placeholder,
            onFocus,
            onChange: (event: ChangeEvent<HTMLInputElement>) => {
              // Here, not in onStateChange: that comes after the render, which
              // would put the old text back over the next letter.
              setQuery(event.currentTarget.value);
              typed.current = true;
            },
            onBlur: (event: FocusEvent<HTMLElement>) => {
              // What was typed only searches; left behind it would look chosen.
              setQuery("");
              onBlur?.(event);
            },
            onKeyDown: (event) => {
              const active = shown[highlightedIndex];
              if (event.key.startsWith("Arrow")) typed.current = false;
              if (
                event.key === " " &&
                isOpen &&
                active &&
                !active.disabled &&
                // Highlighted by typing: the space is part of the text.
                !(typed.current && highlightedIndex === offered)
              ) {
                event.preventDefault();
                choose(active);
              }
              if (
                event.key === "Backspace" &&
                query === "" &&
                chosenCount > 0
              ) {
                commit(chosen.slice(0, -1));
              }
            },
            "aria-describedby": joinIds(
              state["aria-describedby"],
              chosenCount > 0 ? countId : undefined,
            ),
            // The text is empty after a choice, so the browser would keep
            // asking for one. Screen readers still hear "required".
            required: state.required && chosenCount === 0,
            "aria-expanded": isShown,
            "aria-busy": news.searching !== undefined || undefined,
            "aria-required": state.required ? true : undefined,
          })}
          className={cn(
            bareInputClasses,
            "h-tag-height min-w-control-2xl px-1",
          )}
        />
        <Icon
          icon={ChevronsUpDown}
          className={cn(
            "pointer-events-none absolute inset-y-0 right-2.5 my-auto",
            disabled ? "text-disabled" : "text-muted",
          )}
        />
      </div>
      <span id={countId} aria-live="polite" className="sr-only">
        {chosenCount === 0
          ? null
          : own.max === undefined
            ? countLabel(chosenCount)
            : ofTotalLabel(chosenCount, own.max)}
      </span>
      <div className={cn(sheetPosition, !isShown && "hidden")}>
        {loadOptions || own.max !== undefined ? <ListStatus {...news} /> : null}
        <ul
          {...getMenuProps({ ...named, "aria-multiselectable": true })}
          className={listClasses(isOpen && shown.length > 0)}
        >
          {isOpen
            ? shown.flatMap((option, index) => {
                if (option.value === RETRY)
                  return [
                    <li
                      key={RETRY}
                      {...getItemProps({ item: option, index })}
                      className={cn(
                        "flex min-h-option-height cursor-pointer items-center gap-2 rounded-xs px-2 text-sm text-danger select-none",
                        highlightedIndex === index && "bg-state-hover",
                      )}
                    >
                      <Icon icon={CircleAlert} size="sm" className="shrink-0" />
                      <span className="min-w-0 flex-1">{news.error}</span>{" "}
                      <span
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                      >
                        {retryLabel}
                      </span>
                    </li>,
                  ];
                if (option.value === CREATE)
                  return [
                    <li
                      key={CREATE}
                      {...getItemProps({ item: option, index })}
                      className={cn(
                        "flex min-h-option-height cursor-pointer items-center gap-2 rounded-xs px-2 text-md text-brand-text select-none",
                        highlightedIndex === index && "bg-brand-subtle",
                      )}
                    >
                      <Icon icon={Plus} className="shrink-0" />
                      <span className="min-w-0 flex-1 truncate">
                        {createLabel(option.label)}
                      </span>
                    </li>,
                    ...(shown.length > 1 ? [rule] : []),
                  ];
                const all = option.value === ALL;
                const on = all ? allChosen : chosen.includes(option);
                const row = (
                  <li
                    key={option.value}
                    {...getItemProps({ item: option, index })}
                    aria-selected={on}
                    data-active={highlightedIndex === index || undefined}
                    className={cn(
                      "flex min-h-option-height cursor-pointer items-center gap-3 rounded-xs px-2 text-md text-default select-none",
                      "aria-disabled:pointer-events-none aria-disabled:text-disabled",
                      all && "font-medium text-strong",
                      highlightedIndex === index && "bg-state-hover",
                    )}
                  >
                    <CheckboxMark
                      checked={on}
                      indeterminate={all && !on && chosenCount > 0}
                      disabled={option.disabled}
                    />
                    {option.icon ? (
                      <Icon
                        icon={option.icon}
                        className={
                          option.disabled ? "text-disabled" : "text-muted"
                        }
                      />
                    ) : null}
                    <span className="min-w-0 flex-1 truncate">
                      <Highlighted label={option.label} query={query} />
                    </span>{" "}
                    {all || option.meta !== undefined ? (
                      <span className="text-sm font-regular text-muted tabular-nums">
                        {all
                          ? ofTotalLabel(chosenCount, options.length)
                          : option.meta}
                      </span>
                    ) : null}
                  </li>
                );
                return all ? [row, rule] : [row];
              })
            : null}
        </ul>
        {isShown && shown.length === 0 && news.searching === undefined ? (
          <p className={emptyClasses}>{emptyText}</p>
        ) : null}
        {isOpen && shown.length > 0 ? <KeyHints /> : null}
      </div>
    </>
  );
}

/** A line between the first row and the options. */
const rule = (
  <li
    key="rule"
    role="presentation"
    className="-mx-1 my-1 border-t border-default"
  />
);

/** The keys that work in the list, for people looking at it. */
function KeyHints() {
  return (
    <div
      aria-hidden="true"
      className="mx-1 flex gap-3 border-t border-default px-3 py-2 text-xs text-muted"
    >
      <span>
        <Shortcut keys="Space" /> toggle
      </span>
      <span>
        <Shortcut keys="⌫" /> remove last
      </span>
      <span>
        <Shortcut keys="Esc" /> close
      </span>
    </div>
  );
}

/**
 * How many tags fit on two lines with the input after them. It measures with
 * every tag shown, then hides from the end until the rest fit.
 */
function useFit(
  box: { current: HTMLDivElement | null },
  chosen: MultiSelectOption[],
): number {
  const [fit, setFit] = useState(chosen.length);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setWidth(el.clientWidth);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [box]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const tags = [...el.querySelectorAll<HTMLElement>("[data-tag]")];
    const more = el.querySelector<HTMLElement>("[data-more]");
    const input = el.querySelector("input");
    const [first] = tags;
    if (!first || !more || !input) {
      setFit(chosen.length);
      return;
    }
    for (const tag of tags) tag.hidden = false;
    more.hidden = true;
    const overflows = () =>
      input.offsetTop - first.offsetTop > first.offsetHeight * 2;
    let count = tags.length;
    while (count > 1 && overflows()) {
      more.hidden = false;
      count -= 1;
      const tag = tags[count];
      if (tag) tag.hidden = true;
    }
    setFit(count);
  }, [box, chosen, width]);
  return Math.min(fit, chosen.length);
}

/** One line that says how many, and opens the options as checkboxes. */
function SummaryField({
  own,
  chosen,
  commit,
  query,
  setQuery,
  news,
  creating,
  retry,
  touch,
}: LayoutProps & { touch: boolean }) {
  const {
    options,
    placeholder,
    size = "md",
    emptyText,
    createLabel = defaultCreate,
    retryLabel = "Try again",
    filter = matchesLabel,
    countLabel = defaultCount,
    searchLabel = "Find an option",
    clearLabel = "Clear",
    doneLabel = "Done",
    id,
    onFocus,
    onBlur,
    ref,
  } = own;
  const field = useField();
  const generated = useId();
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    setQuery("");
  };
  const button = useRef<HTMLButtonElement>(null);
  const mergedRef = useMergedRefs(button, ref as Ref<HTMLButtonElement>);
  const { required, ...state } = fieldProps(field, {
    id,
    disabled: own.disabled,
    required: own.required,
    "aria-describedby": own["aria-describedby"],
    "aria-invalid": own["aria-invalid"],
  });
  const named = naming(
    field?.labelId,
    own["aria-label"],
    own["aria-labelledby"],
  );
  const count = chosen.length;
  const title = field?.label ?? own["aria-label"] ?? searchLabel;
  const label = typeof title === "string" ? title : searchLabel;
  const trigger = (
    <button
      ref={mergedRef}
      type="button"
      role="combobox"
      {...state}
      {...named}
      id={state.id ?? `${generated}-summary`}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-required={required ? true : undefined}
      onFocus={onFocus}
      onBlur={onBlur}
      className={cn(
        fieldClasses,
        fieldSizes[size],
        "flex cursor-pointer items-center gap-2 pr-8 text-left disabled:cursor-not-allowed",
      )}
    >
      {count > 0 ? (
        <>
          <span
            className={cn("shrink-0", display(own) === "tags" && "font-medium")}
          >
            {countLabel(count)}
          </span>
          {display(own) === "tags" ? (
            <>
              {" "}
              <span className={cn("truncate", !state.disabled && "text-muted")}>
                {chosen.map((o) => o.label).join(", ")}
              </span>
            </>
          ) : null}
        </>
      ) : (
        <span className={cn("truncate", !state.disabled && "text-placeholder")}>
          {placeholder}
        </span>
      )}
      <Icon
        icon={ChevronsUpDown}
        className={cn(
          "pointer-events-none absolute inset-y-0 right-2.5 my-auto",
          state.disabled ? "text-disabled" : "text-muted",
        )}
      />
    </button>
  );
  const list = (
    <OptionChecklist
      label={label}
      options={options}
      values={chosen.map((o) => o.value)}
      onToggle={(option) => {
        commit(toggled(chosen, option));
      }}
      filter={filter}
      // A short list in a popover is quicker to scan than to search.
      searchLabel={
        touch || own.creatable || own.loadOptions || options.length > 8
          ? searchLabel
          : undefined
      }
      query={query}
      onQueryChange={setQuery}
      news={own.loadOptions || own.max !== undefined ? news : undefined}
      onRetry={retry}
      retryLabel={retryLabel}
      createLabel={creating === undefined ? undefined : createLabel(creating)}
      onCreate={() => {
        if (creating === undefined) return;
        commit([...chosen, { value: creating, label: creating }]);
        setQuery("");
      }}
      emptyText={emptyText}
      touch={touch}
    />
  );
  return (
    <>
      {touch ? (
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
          <SheetContent
            onOpenAutoFocus={(event) => {
              // Not into the search: that would raise the keyboard.
              event.preventDefault();
              if (event.target instanceof HTMLElement) event.target.focus();
            }}
          >
            <SheetHeader title={title}>
              <Button
                variant="ghost"
                size="sm"
                disabled={count === 0}
                onClick={() => {
                  commit(chosen.filter((o) => o.disabled));
                }}
              >
                {clearLabel}
              </Button>
            </SheetHeader>
            {list}
            <SheetFooter>
              <Dialog.Close asChild>
                <Button variant="primary" size="lg" className="flex-1">
                  {count > 0
                    ? `${doneLabel} · ${countLabel(count)}`
                    : doneLabel}
                </Button>
              </Dialog.Close>
            </SheetFooter>
          </SheetContent>
        </Dialog.Root>
      ) : (
        <FloatingRoot open={open} onOpenChange={setOpen}>
          <Popover.Trigger asChild>{trigger}</Popover.Trigger>
          <FloatingContent
            align="start"
            aria-label={label}
            className="max-w-popover-width min-w-menu-min-width bg-surface-raised"
          >
            {list}
          </FloatingContent>
        </FloatingRoot>
      )}
      {required && count === 0 ? (
        // A button can't be required, so the browser asks here.
        <input
          aria-hidden="true"
          tabIndex={-1}
          required
          value=""
          onChange={() => undefined}
          onFocus={() => button.current?.focus()}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
        />
      ) : null}
    </>
  );
}

const display = (own: MultiSelectProps) => own.display ?? "tags";
