"use client";

import {
  type AriaAttributes,
  type FocusEvent,
  type ReactNode,
  type Ref,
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
import { ChevronsUpDown } from "lucide-react";
import { Dialog, Popover } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { useEscapeToClose } from "../../lib/use-escape-to-close.ts";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";
import { Highlighted } from "../../lib/highlighted.tsx";
import { touchQuery } from "../../lib/media.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { RemoveButton } from "../../lib/remove-button.tsx";
import { SheetContent, SheetFooter, SheetHeader } from "../../lib/sheet.tsx";
import { useMedia } from "../../lib/use-media.ts";
import { Button } from "../Button/Button.tsx";
import { CheckboxMark } from "../Checkbox/CheckboxMark.tsx";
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

/** One choice: a value and its name, as in a `Combobox`. */
export interface MultiSelectOption extends ComboboxOption {
  /** Shown at the row's end, such as how many projects it has. */
  meta?: ReactNode;
}

export interface MultiSelectProps {
  /** Every choice, in the order to list them. */
  options: MultiSelectOption[];
  /** The chosen values, for a controlled field. */
  values?: string[];
  /** The starting values, for an uncontrolled field. */
  defaultValues?: string[];
  /** Called with every chosen value, in the order they were chosen. */
  onValuesChange?: (values: string[]) => void;
  /**
   * Shows a first row that chooses everything, or clears it, under this name:
   * "All regions". With a mouse and keyboard only.
   */
  allLabel?: string;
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
  /** Shown when nothing matches what was typed. Default "No matches". */
  emptyText?: ReactNode;
  /** Which options match what was typed. Default: the label contains it. */
  filter?: (option: MultiSelectOption, query: string) => boolean;
  /** Each tag's remove button name. Default "Remove <label>". */
  removeLabel?: (label: string) => string;
  /** The summary. Default "<count> selected". */
  countLabel?: (count: number) => string;
  /** What stands for the tags that don't fit on two lines. Default "+<count> more". */
  moreLabel?: (count: number) => string;
  /** The `allLabel` row's count. Default "<count> of <total>". */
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
  own: MultiSelectProps;
  chosen: MultiSelectOption[];
  commit: (next: MultiSelectOption[]) => void;
}

/**
 * Several values from a list: regions, owners, statuses. With a mouse the
 * field holds each choice as a tag and filters the list as you type. On a
 * touch screen, where a tag's remove button would be too small, it says "3
 * selected" and opens a sheet of checkboxes. Inside a `Field` it takes the
 * field's id, label, description and states; on its own, give it an
 * `aria-label`.
 */
export function MultiSelect(props: MultiSelectProps) {
  const { options, values, defaultValues = [], onValuesChange } = props;
  const touch = useMedia(touchQuery);
  const [inner, setInner] = useState(defaultValues);
  const chosenValues = values ?? inner;
  const chosen = useMemo(
    () => chosenValues.flatMap((v) => options.filter((o) => o.value === v)),
    [chosenValues, options],
  );
  const commit = (next: MultiSelectOption[]) => {
    const picked = next.map((o) => o.value);
    // Values without an option, which may still be loading, stay.
    const kept = chosenValues.filter(
      (v) => picked.includes(v) || !options.some((o) => o.value === v),
    );
    const nextValues = [...kept, ...picked.filter((v) => !kept.includes(v))];
    if (values === undefined) setInner(nextValues);
    onValuesChange?.(nextValues);
  };
  const summary = touch || props.display === "summary";
  const { name, form, className } = props;
  const field = useField();
  const disabled = props.disabled ?? field?.disabled;
  return (
    <div className={cn("relative", className)}>
      {summary ? (
        <SummaryField
          own={props}
          chosen={chosen}
          commit={commit}
          touch={touch}
        />
      ) : (
        <TagsField own={props} chosen={chosen} commit={commit} />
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

/** Tags in the field, then an input that filters the list under it. */
function TagsField({ own, chosen, commit }: LayoutProps) {
  const {
    options,
    allLabel,
    placeholder,
    emptyText = "No matches",
    filter = matchesLabel,
    removeLabel = (label: string) => `Remove ${label}`,
    countLabel = defaultCount,
    moreLabel = (count) => `+${String(count)} more`,
    ofTotalLabel = (count, total) => `${String(count)} of ${String(total)}`,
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
  const [query, setQuery] = useState("");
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
  const shown = useMemo(
    () => (query === "" ? unfiltered : options.filter((o) => filter(o, query))),
    [options, unfiltered, query, filter],
  );

  const choose = (option: MultiSelectOption) => {
    if (option.value !== ALL) commit(toggled(chosen, option));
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
  } = useCombobox<MultiSelectOption>({
    items: shown,
    itemToString: (o) => o?.label ?? "",
    itemToKey: (o) => o?.value,
    isItemDisabled: (o) => Boolean(o.disabled),
    selectedItem: null,
    inputValue: query,
    inputId: state.id ?? `${generated}-input`,
    menuId: `${generated}-list`,
    stateReducer: (
      before: UseComboboxState<MultiSelectOption>,
      { changes, type }: UseComboboxStateChangeOptions<MultiSelectOption>,
    ) =>
      type === useCombobox.stateChangeTypes.InputKeyDownEnter ||
      type === useCombobox.stateChangeTypes.ItemClick
        ? // Stay open, on the same option, with the query cleared.
          {
            ...changes,
            isOpen: true,
            highlightedIndex: unfiltered.findIndex(
              (o) => o.value === shown[before.highlightedIndex]?.value,
            ),
            inputValue: "",
          }
        : changes,
    onStateChange: ({ inputValue, type, selectedItem }) => {
      if (
        type === useCombobox.stateChangeTypes.InputKeyDownEnter ||
        type === useCombobox.stateChangeTypes.ItemClick
      ) {
        if (selectedItem) choose(selectedItem);
        setQuery("");
      } else if (type === useCombobox.stateChangeTypes.InputChange)
        setQuery(inputValue ?? "");
    },
  });
  useEscapeToClose(isOpen, closeMenu);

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
              "h-tag-height max-w-full items-center gap-1 rounded-xs bg-muted pr-0.5 pl-2 text-sm not-[[hidden]]:inline-flex",
              disabled ? "text-disabled" : "text-strong",
            )}
          >
            <span className="truncate">{option.label}</span>
            <RemoveButton
              // Backspace and the list do this from the keyboard.
              tabIndex={-1}
              aria-label={removeLabel(option.label)}
              disabled={disabled}
              onClick={() => {
                commit(chosen.filter((o) => o !== option));
              }}
            />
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
            ref: mergedRef,
            placeholder,
            onFocus,
            onBlur: (event: FocusEvent<HTMLElement>) => {
              // What was typed only searches; left behind it would look chosen.
              setQuery("");
              onBlur?.(event);
            },
            onKeyDown: (event) => {
              const active = shown[highlightedIndex];
              if (event.key === " " && isOpen && active && !active.disabled) {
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
        {chosenCount > 0 ? countLabel(chosenCount) : null}
      </span>
      <div className={cn(sheetPosition, !isOpen && "hidden")}>
        <ul
          {...getMenuProps({ ...named, "aria-multiselectable": true })}
          className={listClasses(isOpen && shown.length > 0)}
        >
          {isOpen
            ? shown.flatMap((option, index) => {
                const all = option.value === ALL;
                const on = all ? allChosen : chosen.includes(option);
                const row = (
                  <li
                    key={option.value}
                    {...getItemProps({ item: option, index })}
                    aria-selected={on}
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
                return all
                  ? [
                      row,
                      <li
                        key="rule"
                        role="presentation"
                        className="-mx-1 my-1 border-t border-default"
                      />,
                    ]
                  : [row];
              })
            : null}
        </ul>
        {isOpen && shown.length === 0 ? (
          <p className={emptyClasses}>{emptyText}</p>
        ) : null}
        {isOpen && shown.length > 0 ? <KeyHints /> : null}
      </div>
    </>
  );
}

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
  touch,
}: LayoutProps & { touch: boolean }) {
  const {
    options,
    placeholder,
    size = "md",
    emptyText = "No matches",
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
  const [open, setOpen] = useState(false);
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
      searchLabel={touch || options.length > 8 ? searchLabel : undefined}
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
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger asChild>{trigger}</Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="start"
              sideOffset={floatingOffset}
              aria-label={label}
              className={cn(
                sheetClasses,
                floatingMotion,
                "max-w-popover-width min-w-menu-min-width bg-surface-raised",
              )}
            >
              {list}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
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
