"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";
import {
  useCombobox,
  type UseComboboxState,
  type UseComboboxStateChangeOptions,
} from "downshift";
import { Check, type LucideIcon, Search } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useEscapeToClose } from "../../lib/use-escape-to-close.ts";
import { announce, useTypedEarly } from "../../lib/use-typed-early.ts";
import { Highlighted } from "../../lib/highlighted.tsx";
import { fieldProps, useField } from "../Field/field-context.ts";
import { controlClasses } from "../Input/control-classes.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import { emptyClasses, listClasses, naming, sheetPosition } from "./parts.ts";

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
  /** In a form, the chosen value (not its label) is sent under this name. */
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

/** What an option shows: its icon, its name and, once chosen, a check. */
function OptionContent({
  option,
  query,
  chosen,
}: {
  option: ComboboxOption;
  query: string;
  chosen: boolean;
}) {
  return (
    <>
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
        <Icon icon={Check} className="ml-auto shrink-0 text-brand-text" />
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
        <Shortcut keys="↑↓" /> move
      </span>
      <span>
        <Shortcut keys="↵" /> select
      </span>
      <span>
        <Shortcut keys="Esc" /> close
      </span>
    </div>
  );
}

function optionClasses(highlighted: boolean) {
  return cn(
    "flex min-h-option-height cursor-pointer items-center gap-2 rounded-xs px-2 text-md text-default select-none",
    "aria-selected:font-medium aria-selected:text-strong aria-disabled:pointer-events-none aria-disabled:text-disabled pointer-coarse:min-h-touch",
    highlighted && "bg-state-hover",
  );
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
 * than about eight, or from any long list. The chosen option carries a check,
 * and the part of each name that matches what was typed is picked out. Typing
 * highlights the first match, arrows move the highlight, Enter chooses and
 * Escape closes. Inside a `Field` it takes the field's id, label, description
 * and states; on its own, give it an `aria-label`.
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
  // The match that typing highlights: the first that can be chosen, or -1.
  const firstMatch = (text: string) =>
    text.trim() === ""
      ? -1
      : options.filter((o) => filter(o, text)).findIndex((o) => !o.disabled);
  const state = fieldProps(field, props);
  const named = naming(field?.labelId, ariaLabel, ariaLabelledBy);
  const inputId = state.id ?? `${generated}-input`;

  const {
    isOpen,
    highlightedIndex,
    getInputProps,
    getMenuProps,
    getItemProps,
    closeMenu,
    selectItem,
  } = useCombobox<ComboboxOption>({
    items: shown,
    itemToString: (o) => o?.label ?? "",
    itemToKey: (o) => o?.value,
    isItemDisabled: (o) => Boolean(o.disabled),
    selectedItem: chosen,
    inputId,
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
      if (type === useCombobox.stateChangeTypes.InputChange)
        return {
          ...changes,
          highlightedIndex: firstMatch(changes.inputValue ?? ""),
        };
      // With nothing highlighted, Enter does nothing. (downshift would close.)
      if (
        type === useCombobox.stateChangeTypes.InputKeyDownEnter &&
        state.highlightedIndex < 0
      )
        return state;
      // Leaving the field settles its text, so that it always shows what is
      // chosen: emptied, nothing is; otherwise the chosen option's name.
      if (type !== useCombobox.stateChangeTypes.InputBlur) return changes;
      // The match that typing highlighted is an offer: leaving doesn't take it.
      const offered =
        query !== null && state.highlightedIndex === firstMatch(query);
      const picked =
        (offered ? null : changes.selectedItem) ?? state.selectedItem;
      const emptied =
        state.inputValue === "" && picked?.value === state.selectedItem?.value;
      return emptied
        ? { ...changes, selectedItem: null, inputValue: "" }
        : {
            ...changes,
            selectedItem: picked,
            inputValue: picked?.label ?? "",
          };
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
  useTypedEarly(inputId, (el) => {
    if (el === document.activeElement) announce(el);
    // Left already: a search is dropped, and an emptied field chooses nothing.
    else if (el.value === "") selectItem(null);
  });

  return (
    <div className={cn("relative", className)}>
      <span className="relative block">
        <input
          {...getInputProps({
            ...props,
            ...state,
            ...named,
            id: inputId,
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
