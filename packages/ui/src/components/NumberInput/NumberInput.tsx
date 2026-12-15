"use client";

import {
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { useValidity } from "../../lib/use-validity.ts";
import { fieldProps, joinIds, useField } from "../Field/field-context.ts";
import { Icon } from "../Icon/Icon.tsx";
import {
  bareInputClasses,
  fieldBoxClasses,
  type FieldSize,
} from "../Input/control-classes.ts";

const grouping = new Map<number | undefined, Intl.NumberFormat>();

/** Indian grouping (4,82,500), with a fixed number of decimals if asked. */
function format(value: number, fractionDigits: number | undefined): string {
  let f = grouping.get(fractionDigits);
  if (!f) {
    f = new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits ?? 20,
      useGrouping: true,
    });
    grouping.set(fractionDigits, f);
  }
  return f.format(value);
}

/**
 * What a person typed, as a number: commas and spaces are ignored, and a
 * true minus sign counts as one. `null` for an empty field, `NaN` for
 * anything that is not a number.
 */
export function parseNumber(text: string): number | null {
  const plain = text.replace(/[\s,]/g, "").replace("−", "-");
  if (plain === "") return null;
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(plain)) return Number.NaN;
  return Number(plain);
}

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/** One step on, without floating-point noise (0.1 + 0.2) and without losing the figure's own decimals. */
function addStep(value: number, step: number): number {
  const places = Math.max(decimals(value), decimals(step));
  return Number((value + step).toFixed(places));
}

export interface NumberInputProps extends Omit<
  ComponentPropsWithRef<"input">,
  | "value"
  | "defaultValue"
  | "onChange"
  | "type"
  | "min"
  | "max"
  | "step"
  | "size"
> {
  /** The value, for a controlled field. `null` is empty. */
  value?: number | null;
  /** The starting value, for an uncontrolled field. */
  defaultValue?: number | null;
  /** Called with the number whenever it changes; `null` when emptied. Not called while the text is not a number. */
  onValueChange?: (value: number | null) => void;
  /**
   * Called once a change is finished: on Enter, or on leaving the field. Save
   * here when one edit should be one step to undo.
   */
  onValueCommit?: (value: number | null) => void;
  /** `sm` only in toolbars, filters and an `Inspector`. */
  size?: FieldSize;
  /**
   * Several things are selected and their values differ: the empty field says
   * "Mixed" (or your `placeholder`). Pass `value={null}` with it.
   */
  mixed?: boolean;
  /** The unit, outside the figure: `MW`, `kV`, `°`, `₹`. */
  unit?: ReactNode;
  /** `end` (the default) for units; `start` for a currency sign. */
  unitPosition?: "start" | "end";
  min?: number;
  max?: number;
  /** How far Arrow Up and Down and the steppers move the value; ten times that with Shift. Default 1. */
  step?: number;
  /** Decimal places to show when the field loses focus. Default: as typed. */
  fractionDigits?: number;
  /** Show the − and + buttons. For small counts and settings, not amounts. */
  steppers?: boolean;
  /** In a form, the plain number is sent under this name: `482500`. */
  name?: string;
  /**
   * What the browser says when a form is sent with text that is not a number,
   * or a number outside `min` and `max`. Default, in English, names the limits.
   */
  invalidMessage?: string;
  /** The − button's name. Name the field: "Decrease capacity". */
  decrementLabel?: string;
  /** The + button's name. Name the field: "Increase capacity". */
  incrementLabel?: string;
}

function rangeMessage(min: number | undefined, max: number | undefined) {
  const limit = (n: number) => format(n, undefined);
  if (min !== undefined && max !== undefined)
    return `Enter a number from ${limit(min)} to ${limit(max)}.`;
  if (min !== undefined) return `Enter a number, ${limit(min)} or more.`;
  if (max !== undefined) return `Enter a number, ${limit(max)} or less.`;
  return "Enter a number.";
}

/**
 * A field for a quantity, with tabular numerals. The unit sits in its own
 * cell beside the figure and is read out with the field (it describes the
 * input); − and + buttons are optional. People can type with or without commas; the figure is grouped the Indian way (4,82,500) when the
 * field loses focus. Arrow Up and Down step the value within `min`–`max`.
 * Text that is not a number, or a number out of range, marks the field invalid
 * when it loses focus. Inside a `Field` it takes the field's id, description and states.
 */
export function NumberInput({
  value,
  defaultValue = null,
  onValueChange,
  onValueCommit,
  size = "md",
  mixed = false,
  placeholder = mixed ? "Mixed" : undefined,
  unit,
  unitPosition = "end",
  min,
  max,
  step = 1,
  fractionDigits,
  steppers = false,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  className,
  name,
  form,
  invalidMessage,
  ref,
  onPointerDown,
  onBlur,
  onFocus,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const field = useField();
  const generated = useId();
  const state = fieldProps(field, props);
  const inputId = state.id ?? generated;
  const unitId = `${inputId}-unit`;
  const controlled = value !== undefined;
  const [inner, setInner] = useState<number | null>(defaultValue);
  const current = controlled ? value : inner;
  const shown = (n: number | null) =>
    n === null ? "" : format(n, fractionDigits);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(false);
  // Until something is typed, the field follows the value, even while it has
  // the focus: an undo or another person may change it.
  const [typed, setTyped] = useState(false);
  // What was typed is not a number; known once the field is left.
  const [unreadable, setUnreadable] = useState(false);
  // What the last finished change left, to tell the next one from no change.
  const committed = useRef<number | null>(current);
  const plain = current === null ? "" : String(current);
  const display =
    (editing && typed) || unreadable ? text : editing ? plain : shown(current);
  const disabled = state.disabled;
  const readOnly = props.readOnly ?? false;
  const input = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(input, ref);
  const outOfRange =
    current !== null &&
    (current < (min ?? -Infinity) || current > (max ?? Infinity));
  useValidity(
    input,
    unreadable || outOfRange ? (invalidMessage ?? rangeMessage(min, max)) : "",
  );

  // Showing the plain figure drops the browser's selection of the whole text,
  // so typing after Tab would add to the figure instead of replacing it.
  const pressed = useRef(false);
  useLayoutEffect(() => {
    if (editing && !pressed.current) input.current?.select();
    pressed.current = false;
  }, [editing]);

  function type(next: string) {
    if (!typed) committed.current = current;
    setTyped(true);
    setText(next);
    setUnreadable(false);
  }

  function commit(next: number | null) {
    if (!controlled) setInner(next);
    if (next !== current) onValueChange?.(next);
  }

  function clamp(n: number): number {
    return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  }

  function stepBy(direction: number) {
    if (readOnly) return;
    const parsed = parseNumber(display);
    // Different values have no one value to step from.
    if (mixed && parsed === null) return;
    const base =
      parsed !== null && !Number.isNaN(parsed) ? parsed : (current ?? 0);
    const next = clamp(addStep(base, direction * step));
    commit(next);
    if (editing) {
      type(String(next));
      return;
    }
    // A button pressed from outside the field is a finished change.
    setTyped(false);
    setUnreadable(false);
    if (next === current) return;
    committed.current = next;
    onValueCommit?.(next);
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    setEditing(true);
    onFocus?.(event);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    setEditing(false);
    pressed.current = false;
    settle();
    onBlur?.(event);
  }

  /** Take what was typed, or mark it. */
  function settle() {
    if (!typed) return;
    const parsed = parseNumber(text);
    const readable = parsed === null || !Number.isNaN(parsed);
    setUnreadable(!readable);
    // Text that could not be read stays, to be corrected.
    if (!readable) return;
    setTyped(false);
    commit(parsed);
    if (parsed === committed.current) return;
    committed.current = parsed;
    onValueCommit?.(parsed);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    // Enter sends the form.
    if (event.key === "Enter") settle();
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      stepBy((event.key === "ArrowUp" ? 1 : -1) * (event.shiftKey ? 10 : 1));
    }
  }

  // The parts of one field darken together.
  const edge = disabled
    ? "border-default"
    : "border-field group-hover/field:border-control";
  const unitClasses = cn(
    "flex shrink-0 items-center bg-muted px-3 text-md text-muted transition-control",
    edge,
  );
  const stepperClasses = cn(
    edge,
    "flex w-control-md shrink-0 cursor-pointer items-center justify-center border-l text-muted transition-control last:rounded-r-xs hover:bg-state-hover hover:text-strong active:bg-state-pressed focus-visible:focus-inside disabled:cursor-not-allowed disabled:bg-transparent disabled:text-disabled pointer-coarse:w-control-lg",
  );

  return (
    <div
      // The whole box is the control, so its unit and steppers count as part
      // of an inactive control when it is disabled.
      aria-disabled={disabled ? true : undefined}
      className={cn(
        fieldBoxClasses,
        "flex items-stretch pointer-coarse:h-control-lg",
        size === "sm" ? "h-control-sm" : "h-control-md",
        className,
      )}
    >
      {unit && unitPosition === "start" ? (
        <span id={unitId} className={cn(unitClasses, "rounded-l-xs border-r")}>
          {unit}
        </span>
      ) : null}
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        {...props}
        {...state}
        placeholder={placeholder}
        ref={mergedRef}
        id={inputId}
        aria-describedby={joinIds(
          unit ? unitId : undefined,
          state["aria-describedby"],
        )}
        aria-invalid={
          unreadable || (outOfRange && !editing) ? true : state["aria-invalid"]
        }
        form={form}
        onPointerDown={(event) => {
          pressed.current = event.currentTarget !== document.activeElement;
          onPointerDown?.(event);
        }}
        value={display}
        onChange={(event) => {
          type(event.target.value);
          const parsed = parseNumber(event.target.value);
          if (parsed === null || !Number.isNaN(parsed)) commit(parsed);
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          bareInputClasses,
          "px-input-padding tabular-nums",
          size === "sm" &&
            "px-2.5 text-sm pointer-coarse:text-input-text-touch",
          mixed && "placeholder:text-muted placeholder:italic",
        )}
      />
      {name ? (
        // The form gets the number, not the grouped text.
        <input
          type="hidden"
          name={name}
          form={form}
          value={unreadable ? "" : (current ?? "")}
          disabled={disabled}
        />
      ) : null}
      {unit && unitPosition === "end" ? (
        <span
          id={unitId}
          className={cn(unitClasses, "border-l last:rounded-r-xs")}
        >
          {unit}
        </span>
      ) : null}
      {steppers ? (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label={decrementLabel}
            aria-controls={inputId}
            disabled={
              (disabled ?? false) ||
              readOnly ||
              (min !== undefined && current !== null && current <= min)
            }
            onClick={() => {
              stepBy(-1);
            }}
            className={stepperClasses}
          >
            <Icon icon={Minus} size="sm" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={incrementLabel}
            aria-controls={inputId}
            disabled={
              (disabled ?? false) ||
              readOnly ||
              (max !== undefined && current !== null && current >= max)
            }
            onClick={() => {
              stepBy(1);
            }}
            className={stepperClasses}
          >
            <Icon icon={Plus} size="sm" />
          </button>
        </>
      ) : null}
    </div>
  );
}
