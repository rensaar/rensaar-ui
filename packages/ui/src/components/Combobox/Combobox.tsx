"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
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
import { Check, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { sheetClasses } from "../../lib/floating.ts";
import { joinIds, useField } from "../Field/field-context.ts";
import { controlClasses } from "../Input/control-classes.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Tag } from "../Tag/Tag.tsx";

/** One choice in a combobox. */
export interface ComboboxOption {
  /** What the app stores. Unique in the list. */
  value: string;
  /** What people see and type to find it. */
  label: string;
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

const chevronClasses = cn(
  "after:pointer-events-none after:absolute after:top-1/2 after:right-select-chevron-inset",
  "after:size-select-chevron-size after:-translate-y-7/10 after:rotate-45 after:border-tick after:border-muted",
  "has-disabled:after:opacity-45",
);

/** The floating sheet the list sits in. */
const sheetPosition = cn(sheetClasses, "absolute inset-x-0 top-full mt-1");

/**
 * The list itself scrolls, so that it is the combobox's popup: dragging its
 * scrollbar keeps focus in the field, and the options stay reachable from the
 * keyboard through the field (axe exempts a combobox popup from needing focus).
 */
function listClasses(hasOptions: boolean) {
  return cn(
    "m-0 max-h-combobox-max-height list-none overflow-y-auto p-0",
    hasOptions && "py-1",
  );
}

function optionClasses(highlighted: boolean) {
  return cn(
    "flex min-h-menu-item-min-height cursor-pointer items-center gap-2 px-3 font-body text-input-text text-ink select-none",
    "aria-disabled:pointer-events-none pointer-coarse:min-h-touch",
    highlighted && "bg-accent-100 text-accent-700",
  );
}

const emptyClasses = "px-3 py-2 font-body text-input-text text-muted";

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
 * `.combobox`: an input that filters a long list as you type, for choosing
 * one item from more than a native select can hold. The list is a floating
 * sheet like the menu, at most `combobox-max-height` before it scrolls; the
 * highlighted option fills `accent-100`, and the chosen one carries an accent
 * check. Arrows move the highlight, Enter chooses, Escape closes. Inside a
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
  id,
  "aria-describedby": describedBy,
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
  const named = naming(field?.labelId, ariaLabel, ariaLabelledBy);

  const {
    isOpen,
    highlightedIndex,
    getInputProps,
    getMenuProps,
    getItemProps,
  } = useCombobox<ComboboxOption>({
    items: shown,
    itemToString: (o) => o?.label ?? "",
    itemToKey: (o) => o?.value,
    isItemDisabled: (o) => Boolean(o.disabled),
    selectedItem: chosen,
    inputId: id ?? field?.id ?? `${generated}-input`,
    menuId: `${generated}-list`,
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

  return (
    <div className={cn("relative", className)}>
      <span className={cn("relative block", chevronClasses)}>
        <input
          {...getInputProps({
            "aria-describedby": joinIds(describedBy, field?.describedBy),
            "aria-invalid":
              props["aria-invalid"] ?? (field?.invalid ? true : undefined),
            disabled: props.disabled ?? field?.disabled,
            required: props.required ?? field?.required,
            ...props,
            ...named,
          })}
          className={cn(controlClasses, "pr-select-padding-end")}
        />
      </span>
      {name ? (
        // The form gets the chosen value, not the label shown in the input.
        <input
          type="hidden"
          name={name}
          form={form}
          value={chosenValue ?? ""}
          disabled={props.disabled ?? field?.disabled}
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
                  className={optionClasses(highlightedIndex === index)}
                >
                  {option.label}
                  {option.value === chosenValue ? (
                    <Icon
                      icon={Check}
                      size="iconButton"
                      className="ml-auto shrink-0 text-accent"
                    />
                  ) : null}
                </li>
              ))
            : null}
        </ul>
        {isOpen && shown.length === 0 ? (
          <p className={cn("m-0", emptyClasses)}>{emptyText}</p>
        ) : null}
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
}

/**
 * `.combobox-multi`: a combobox for several choices. Each choice shows as a
 * neutral tag with a remove button, then the input; the list stays open
 * while you choose. Choosing a chosen option again removes it. Backspace in
 * the empty input moves to the last chip; Backspace or Delete on a chip
 * removes it.
 */
export function MultiCombobox({
  options,
  values,
  defaultValues = [],
  onValuesChange,
  emptyText = "No matches",
  filter = matchesLabel,
  removeLabel = (label) => `Remove ${label}`,
  placeholder,
  className,
  id,
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  name,
  form,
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
  const named = naming(field?.labelId, ariaLabel, ariaLabelledBy);
  const disabled = props.disabled ?? field?.disabled;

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
  } = useCombobox<ComboboxOption>({
    items: shown,
    itemToString: (o) => o?.label ?? "",
    itemToKey: (o) => o?.value,
    isItemDisabled: (o) => Boolean(o.disabled),
    selectedItem: null,
    inputValue: query,
    inputId: id ?? field?.id ?? `${generated}-input`,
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

  return (
    <div className={cn("relative", className)}>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "relative flex min-h-min cursor-text flex-wrap items-center gap-1 border border-control bg-surface py-1 pr-select-padding-end pl-1 hover:border-ink",
          "has-focus-visible:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-0 has-focus-visible:outline-accent has-focus-visible:outline-solid",
          "has-aria-invalid:border-error has-aria-invalid:outline-error",
          "has-disabled:opacity-45 pointer-coarse:min-h-touch",
          chevronClasses,
        )}
      >
        {chosen.map((option, index) => (
          <Tag
            key={option.value}
            tone="neutral"
            {...getSelectedItemProps({ selectedItem: option, index })}
            className="gap-1 focus-visible:outline-offset-0"
          >
            {option.label}
            <button
              type="button"
              tabIndex={-1}
              aria-label={removeLabel(option.label)}
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                removeSelectedItem(option);
              }}
              className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-inherit pointer-coarse:size-8"
            >
              <Icon icon={X} size="meta" />
            </button>
          </Tag>
        ))}
        <input
          {...getInputProps(
            getDropdownProps({
              preventKeyAction: isOpen,
              ref: inputRef,
              placeholder: chosen.length === 0 ? placeholder : undefined,
              "aria-describedby": joinIds(describedBy, field?.describedBy),
              "aria-invalid":
                props["aria-invalid"] ?? (field?.invalid ? true : undefined),
              required: props.required ?? field?.required,
              ...props,
              disabled,
              ...named,
            }),
          )}
          className="min-w-min flex-1 border-0 bg-transparent px-1 py-input-padding-block font-body text-input-text text-ink caret-accent outline-none placeholder:text-muted disabled:opacity-100 pointer-coarse:text-input-text-touch"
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
                  {option.label}
                  {chosenValues.includes(option.value) ? (
                    <Icon
                      icon={Check}
                      size="iconButton"
                      className="ml-auto shrink-0 text-accent"
                    />
                  ) : null}
                </li>
              ))
            : null}
        </ul>
        {isOpen && shown.length === 0 ? (
          <p className={cn("m-0", emptyClasses)}>{emptyText}</p>
        ) : null}
      </div>
    </div>
  );
}
