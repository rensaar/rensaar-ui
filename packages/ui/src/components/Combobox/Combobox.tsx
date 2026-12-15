"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useCombobox,
  useMultipleSelection,
  type UseComboboxState,
  type UseComboboxStateChangeOptions,
} from "downshift";
import { Check, type LucideIcon, Search, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { sheetClasses } from "../../lib/floating.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { fieldProps, useField } from "../Field/field-context.ts";
import {
  bareInputClasses,
  controlClasses,
  fieldBoxClasses,
} from "../Input/control-classes.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Badge } from "../Badge/Badge.tsx";
import { CheckboxMark } from "../Checkbox/CheckboxMark.tsx";
import { Kbd } from "../Kbd/Kbd.tsx";

/** One choice in a combobox. */
export interface ComboboxOption {
  /** What the app stores. Unique in the list. */
  value: string;
  /** What people see and type to find it. */
  label: string;
  /** Shown before the label. Give one to every option or to none. */
  icon?: LucideIcon;
  disabled?: boolean;
}

/** The default filter: the label contains what was typed, ignoring case. */
export function matchesLabel(option: ComboboxOption, query: string): boolean {
  return option.label.toLowerCase().includes(query.trim().toLowerCase());
}

interface SharedProps extends Omit<
  ComponentPropsWithRef<"input">,
  "value" | "defaultValue" | "onChange" | "children"
> {
  /** Every choice, in the order to list them. */
  options: ComboboxOption[];
  /** Shown when nothing matches what was typed. Default "No matches". */
  emptyText?: ReactNode;
  /** Which options match what was typed. Default: the label contains it. */
  filter?: (option: ComboboxOption, query: string) => boolean;
  /**
   * In a form, the chosen value (not its label) is sent under this name;
   * for `MultiCombobox`, once per chosen value.
   */
  name?: string;
}

/** The glass at the start of the field: this list is searched, not scanned. */
function SearchIcon({
  disabled,
  className,
}: {
  disabled: boolean | undefined;
  className: string;
}) {
  return (
    <Icon
      icon={Search}
      className={cn(
        "pointer-events-none",
        disabled ? "text-disabled" : "text-muted",
        className,
      )}
    />
  );
}

/**
 * What an option shows: its icon, its name and, once chosen, a check. With
 * several choices, a touch screen shows a checkbox at the start instead: there
 * the list is also where choices are removed.
 */
function OptionContent({
  option,
  query,
  chosen,
  multiple = false,
}: {
  option: ComboboxOption;
  query: string;
  chosen: boolean;
  multiple?: boolean;
}) {
  return (
    <>
      {multiple ? (
        <CheckboxMark
          checked={chosen}
          disabled={option.disabled}
          className="hidden pointer-coarse:inline-flex"
        />
      ) : null}
      {option.icon ? (
        <Icon
          icon={option.icon}
          className={option.disabled ? "text-disabled" : "text-muted"}
        />
      ) : null}
      <span className="min-w-0 truncate">
        <Highlighted label={option.label} query={query} />
      </span>
      {chosen ? (
        <Icon
          icon={Check}
          className={cn(
            "ml-auto shrink-0 text-brand-text",
            multiple && "pointer-coarse:hidden",
          )}
        />
      ) : null}
    </>
  );
}

/**
 * The keys that work in the list, for people looking at it; a screen reader
 * already says them for a combobox. Not on touch screens, which have no keys.
 */
function KeyHints() {
  return (
    <div
      aria-hidden="true"
      className="mx-1 flex gap-3 border-t border-default px-3 py-2 text-xs text-muted pointer-coarse:hidden"
    >
      <span>
        <Kbd>↑↓</Kbd> move
      </span>
      <span>
        <Kbd>↵</Kbd> select
      </span>
      <span>
        <Kbd>esc</Kbd> close
      </span>
    </div>
  );
}

/** A label with the part that matches what was typed picked out. */
function Highlighted({ label, query }: { label: string; query: string }) {
  const q = query.trim().toLowerCase();
  const at = q ? label.toLowerCase().indexOf(q) : -1;
  if (at < 0) return label;
  return (
    <>
      {label.slice(0, at)}
      <mark className="bg-transparent font-semibold text-brand-text">
        {label.slice(at, at + q.length)}
      </mark>
      {label.slice(at + q.length)}
    </>
  );
}

/** The floating sheet the list sits in. */
const sheetPosition = cn(
  sheetClasses,
  "absolute inset-x-0 top-full mt-1 bg-surface-raised",
);

/**
 * The list itself scrolls, so that it is the combobox's popup: dragging its
 * scrollbar keeps focus in the field, and the options stay reachable from the
 * keyboard through the field (axe exempts a combobox popup from needing focus).
 */
function listClasses(hasOptions: boolean) {
  return cn("max-h-listbox-max-height overflow-y-auto", hasOptions && "p-1");
}

function optionClasses(highlighted: boolean) {
  return cn(
    "flex min-h-option-height cursor-pointer items-center gap-2 rounded-xs px-2 text-md text-default select-none",
    "aria-selected:font-medium aria-selected:text-strong aria-disabled:pointer-events-none aria-disabled:text-disabled pointer-coarse:min-h-touch",
    highlighted && "bg-state-hover",
  );
}

const emptyClasses = "px-3 py-2 text-md text-muted";

/**
 * One Escape closes the list and nothing else. A dialog around the field
 * listens on the document, so this has to hear the key first, on the window.
 */
function useEscapeToClose(isOpen: boolean, closeMenu: () => void) {
  const close = useRef(closeMenu);
  useEffect(() => {
    close.current = closeMenu;
  });
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      event.stopPropagation();
      close.current();
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, [isOpen]);
}

/** The props that name the list: by the Field's label, or by the input's own `aria-label`. */
function naming(
  labelId: string | undefined,
  ariaLabel: string | undefined,
  ariaLabelledBy: string | undefined,
): { "aria-labelledby"?: string; "aria-label"?: string } {
  const by = ariaLabelledBy ?? labelId;
  return by
    ? { "aria-labelledby": by, "aria-label": undefined }
    : { "aria-labelledby": undefined, "aria-label": ariaLabel };
}

export interface ComboboxProps extends SharedProps {
  /** The chosen value, for a controlled combobox. `null` is none. */
  value?: string | null;
  /** The starting value, for an uncontrolled combobox. */
  defaultValue?: string | null;
  /** Called with the chosen value, or `null` when it is cleared. */
  onValueChange?: (value: string | null) => void;
}

/**
 * An input that filters a list as you type, for choosing one item from more
 * than about eight, or from any long list. The chosen option carries a
 * check, and the part of each name that matches what was typed is picked
 * out. Arrows move the highlight, Enter chooses, Escape closes. Inside a
 * `Field` it takes the field's id, label, description and states; on its own,
 * give it an `aria-label`.
 */
export function Combobox({
  options,
  value,
  defaultValue = null,
  onValueChange,
  emptyText = "No matches",
  filter = matchesLabel,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  name,
  form,
  ...props
}: ComboboxProps) {
  const field = useField();
  const generated = useId();
  const [inner, setInner] = useState(defaultValue);
  const chosenValue = value === undefined ? inner : value;
  const chosen = options.find((o) => o.value === chosenValue) ?? null;
  const [query, setQuery] = useState<string | null>(null);
  const shown = useMemo(
    () => (query === null ? options : options.filter((o) => filter(o, query))),
    [options, query, filter],
  );
  const state = fieldProps(field, props);
  const named = naming(field?.labelId, ariaLabel, ariaLabelledBy);

  const {
    isOpen,
    highlightedIndex,
    getInputProps,
    getMenuProps,
    getItemProps,
    closeMenu,
  } = useCombobox<ComboboxOption>({
    items: shown,
    itemToString: (o) => o?.label ?? "",
    itemToKey: (o) => o?.value,
    isItemDisabled: (o) => Boolean(o.disabled),
    selectedItem: chosen,
    inputId: state.id ?? `${generated}-input`,
    menuId: `${generated}-list`,
    stateReducer: (
      state: UseComboboxState<ComboboxOption>,
      { changes, type }: UseComboboxStateChangeOptions<ComboboxOption>,
    ) => {
      // Escape only closes the list. (downshift would clear the choice.)
      if (
        type === useCombobox.stateChangeTypes.InputKeyDownEscape &&
        !state.isOpen
      )
        return state;
      // Leaving the field settles its text, so that it always shows what is
      // chosen: emptied, nothing is; otherwise the chosen option's name.
      if (type !== useCombobox.stateChangeTypes.InputBlur) return changes;
      const picked = changes.selectedItem ?? state.selectedItem;
      const emptied =
        state.inputValue === "" && picked?.value === state.selectedItem?.value;
      return emptied
        ? { ...changes, selectedItem: null, inputValue: "" }
        : { ...changes, inputValue: picked?.label ?? "" };
    },
    onSelectedItemChange: ({ selectedItem }) => {
      const next = selectedItem?.value ?? null;
      if (value === undefined) setInner(next);
      onValueChange?.(next);
    },
    onInputValueChange: ({ inputValue, type }) => {
      // Filter only on what was typed; reopening shows the whole list.
      setQuery(
        type === useCombobox.stateChangeTypes.InputChange ? inputValue : null,
      );
    },
    onIsOpenChange: ({ isOpen: open }) => {
      if (!open) setQuery(null);
    },
  });

  useEscapeToClose(isOpen, closeMenu);

  return (
    <div className={cn("relative", className)}>
      <span className="relative block">
        <input
          {...getInputProps({
            ...props,
            ...state,
            ...named,
          })}
          className={cn(controlClasses, "pl-input-icon-inset")}
        />
        <SearchIcon
          disabled={state.disabled}
          className="absolute inset-y-0 left-2.5 my-auto"
        />
      </span>
      {name ? (
        // The form gets the chosen value, not the label shown in the input.
        <input
          type="hidden"
          name={name}
          form={form}
          value={chosenValue ?? ""}
          disabled={state.disabled}
        />
      ) : null}
      <div className={cn(sheetPosition, !isOpen && "hidden")}>
        <ul
          {...getMenuProps(named)}
          className={listClasses(isOpen && shown.length > 0)}
        >
          {isOpen
            ? shown.map((option, index) => (
                <li
                  key={option.value}
                  {...getItemProps({ item: option, index })}
                  // The chosen option; the highlighted one is the field's
                  // active descendant.
                  aria-selected={option.value === chosenValue}
                  className={optionClasses(highlightedIndex === index)}
                >
                  <OptionContent
                    option={option}
                    query={query ?? ""}
                    chosen={option.value === chosenValue}
                  />
                </li>
              ))
            : null}
        </ul>
        {isOpen && shown.length === 0 ? (
          <p className={emptyClasses}>{emptyText}</p>
        ) : null}
        {isOpen && shown.length > 0 ? <KeyHints /> : null}
      </div>
    </div>
  );
}

export interface MultiComboboxProps extends SharedProps {
  /** The chosen values, for a controlled combobox. */
  values?: string[];
  /** The starting values, for an uncontrolled combobox. */
  defaultValues?: string[];
  /** Called with every chosen value, in the order they were chosen. */
  onValuesChange?: (values: string[]) => void;
  /** Each chip's remove button name. Default "Remove <label>". */
  removeLabel?: (label: string) => string;
  /**
   * The summary that replaces the chips on a touch screen. Default
   * "<count> selected".
   */
  countLabel?: (count: number) => string;
}

/**
 * A combobox for several choices. Each choice shows as a
 * neutral badge with a remove button, then the input; the list stays open
 * while you choose. Choosing a chosen option again removes it. Backspace in
 * the empty input moves to the last chip; Backspace or Delete on a chip
 * removes it.
 *
 * On a touch screen there is no room for a 44px remove button on each chip, so
 * the field says "3 selected" and opens the list, where each option has a
 * checkbox.
 */
export function MultiCombobox({
  options,
  values,
  defaultValues = [],
  onValuesChange,
  emptyText = "No matches",
  filter = matchesLabel,
  removeLabel = (label) => `Remove ${label}`,
  countLabel = (count) => `${String(count)} selected`,
  placeholder,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  name,
  form,
  ref,
  ...props
}: MultiComboboxProps) {
  const field = useField();
  const generated = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultValues);
  const chosenValues = values ?? inner;
  const chosen = useMemo(
    () => chosenValues.flatMap((v) => options.filter((o) => o.value === v)),
    [chosenValues, options],
  );
  const [query, setQuery] = useState("");
  const shown = useMemo(
    () => (query === "" ? options : options.filter((o) => filter(o, query))),
    [options, query, filter],
  );
  const state = fieldProps(field, props);
  const named = naming(field?.labelId, ariaLabel, ariaLabelledBy);
  const disabled = state.disabled;
  const mergedRef = useMergedRefs(inputRef, ref);
  const countId = `${generated}-count`;

  function commit(next: ComboboxOption[]) {
    const nextValues = next.map((o) => o.value);
    if (values === undefined) setInner(nextValues);
    onValuesChange?.(nextValues);
  }

  const { getSelectedItemProps, getDropdownProps, removeSelectedItem } =
    useMultipleSelection<ComboboxOption>({
      selectedItems: chosen,
      itemToKey: (o) => o?.value,
      onSelectedItemsChange: ({ selectedItems }) => {
        commit(selectedItems);
      },
    });

  function toggle(option: ComboboxOption) {
    if (chosenValues.includes(option.value)) {
      commit(chosen.filter((o) => o.value !== option.value));
    } else {
      commit([...chosen, option]);
    }
  }

  const {
    isOpen,
    highlightedIndex,
    getInputProps,
    getMenuProps,
    getItemProps,
    openMenu,
    closeMenu,
  } = useCombobox<ComboboxOption>({
    items: shown,
    itemToString: (o) => o?.label ?? "",
    itemToKey: (o) => o?.value,
    isItemDisabled: (o) => Boolean(o.disabled),
    selectedItem: null,
    inputValue: query,
    inputId: state.id ?? `${generated}-input`,
    menuId: `${generated}-list`,
    stateReducer: (
      state: UseComboboxState<ComboboxOption>,
      { changes, type }: UseComboboxStateChangeOptions<ComboboxOption>,
    ) => {
      switch (type) {
        case useCombobox.stateChangeTypes.InputKeyDownEnter:
        case useCombobox.stateChangeTypes.ItemClick:
          // Stay open, on the same option, with the query cleared.
          return {
            ...changes,
            isOpen: true,
            highlightedIndex: state.highlightedIndex,
            inputValue: "",
          };
        default:
          return changes;
      }
    },
    onStateChange: ({ inputValue, type, selectedItem }) => {
      switch (type) {
        case useCombobox.stateChangeTypes.InputKeyDownEnter:
        case useCombobox.stateChangeTypes.ItemClick:
          if (selectedItem) toggle(selectedItem);
          setQuery("");
          break;
        case useCombobox.stateChangeTypes.InputChange:
          setQuery(inputValue ?? "");
          break;
        default:
          break;
      }
    },
  });

  useEscapeToClose(isOpen, closeMenu);

  return (
    <div className={cn("relative", className)}>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          fieldBoxClasses,
          "relative flex min-h-control-md cursor-text flex-wrap items-center gap-1 py-1 pr-1.5 pl-2.5 pointer-coarse:min-h-control-lg",
        )}
      >
        <SearchIcon disabled={disabled} className="mr-1" />
        {chosen.length > 0 ? (
          <span
            id={countId}
            // Keeps the focus in the input, so that the list stays open.
            onMouseDown={(event) => {
              event.preventDefault();
            }}
            onClick={disabled ? undefined : openMenu}
            className={cn(
              "hidden pointer-coarse:inline pointer-coarse:text-input-text-touch",
              disabled ? "text-disabled" : "text-strong",
            )}
          >
            {countLabel(chosen.length)}
          </span>
        ) : null}
        {chosen.map((option, index) => (
          <Badge
            key={option.value}
            {...getSelectedItemProps({ selectedItem: option, index })}
            className="max-w-full pointer-coarse:hidden"
          >
            <span className="truncate">{option.label}</span>
            <button
              type="button"
              tabIndex={-1}
              aria-label={removeLabel(option.label)}
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                removeSelectedItem(option);
              }}
              className="-mr-1 inline-flex size-icon-sm shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted hover:text-strong disabled:text-disabled hit-area"
            >
              <Icon icon={X} size="xs" />
            </button>
          </Badge>
        ))}
        <input
          {...getInputProps(
            getDropdownProps({
              preventKeyAction: isOpen,
              ...props,
              ...state,
              "aria-describedby":
                [state["aria-describedby"], chosen.length > 0 && countId]
                  .filter(Boolean)
                  .join(" ") || undefined,
              ref: mergedRef,
              placeholder: chosen.length === 0 ? placeholder : undefined,
              // The text is empty after a choice, so the browser would keep
              // asking for one. Screen readers still hear "required".
              required: state.required && chosen.length === 0,
              "aria-required": state.required ? true : undefined,
              ...named,
            }),
          )}
          className={cn(bareInputClasses, "min-w-control-2xl px-1")}
        />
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
      <div className={cn(sheetPosition, !isOpen && "hidden")}>
        <ul
          {...getMenuProps({ ...named, "aria-multiselectable": true })}
          className={listClasses(isOpen && shown.length > 0)}
        >
          {isOpen
            ? shown.map((option, index) => (
                <li
                  key={option.value}
                  {...getItemProps({ item: option, index })}
                  aria-selected={chosenValues.includes(option.value)}
                  className={optionClasses(highlightedIndex === index)}
                >
                  <OptionContent
                    option={option}
                    query={query}
                    chosen={chosenValues.includes(option.value)}
                    multiple
                  />
                </li>
              ))
            : null}
        </ul>
        {isOpen && shown.length === 0 ? (
          <p className={emptyClasses}>{emptyText}</p>
        ) : null}
        {isOpen && shown.length > 0 ? <KeyHints /> : null}
      </div>
    </div>
  );
}
