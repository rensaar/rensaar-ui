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
import {
  AcceptedMark,
  type AcceptedProps,
  useAccepted,
} from "../../lib/accepted.tsx";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { useTypedEarly } from "../../lib/use-typed-early.ts";
import { useValidity } from "../../lib/use-validity.ts";
import { fieldProps, joinIds, useField } from "../Field/field-context.ts";
import { FieldError } from "../Field/FieldMessage.tsx";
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

export interface NumberInputProps
  extends
    Omit<
      ComponentPropsWithRef<"input">,
      | "value"
      | "defaultValue"
      | "onChange"
      | "type"
      | "min"
      | "max"
      | "step"
      | "size"
    >,
    AcceptedProps {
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
  size?: Exclude<FieldSize, "lg">;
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
  /**
   * The click or tap that enters the field selects the whole figure, as Tab
   * does, so typing replaces it. Dragging still selects a part, and the next
   * click puts the caret where it is clicked. Default: every click does that.
   */
  selectOnClick?: boolean;
  /**
   * Show − and + at the ends, for whole numbers people step by one or two. A
   * number out of range is then brought back to the limit when the field is
   * left, with a line under it that says so.
   */
  steppers?: boolean;
  /**
   * In a form, the plain number is sent under this name: `482500`. Text that is
   * not a number stops the form. With `noValidate` it is sent as typed, so
   * check it on the server.
   */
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
  selectOnClick = false,
  steppers = false,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  className,
  name,
  form,
  invalidMessage,
  accepted,
  acceptedLabel,
  ref,
  onPointerDown,
  onClick,
  onBlur,
  onFocus,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const field = useField();
  const [markShown, hideMark] = useAccepted(accepted);
  const generated = useId();
  const state = fieldProps(field, props);
  const inputId = state.id ?? generated;
  const unitId = `${inputId}-unit`;
  const clampedId = `${inputId}-range`;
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
  // With steppers, a number out of range was brought back to the limit.
  const [clamped, setClamped] = useState(false);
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

  // The press under way began outside the field. Unlike `pressed`, it lasts
  // until the click: only then has a drag selected something.
  const entering = useRef(false);

  useTypedEarly(inputId, (el) => {
    if (el !== document.activeElement) {
      type(el.value);
      settle(el.value);
      return;
    }
    // The person is still typing: leave the caret where it is.
    pressed.current = true;
    setEditing(true);
    take(el.value);
  });

  /** Text as it is typed. */
  function take(next: string) {
    type(next);
    const parsed = parseNumber(next);
    if (parsed === null || !Number.isNaN(parsed)) commit(parsed);
  }

  function type(next: string) {
    if (!typed) committed.current = current;
    hideMark();
    setTyped(true);
    setText(next);
    setUnreadable(false);
    setClamped(false);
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
    setClamped(false);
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
    if (typed) settle(text);
    onBlur?.(event);
  }

  /** Take what was typed, or mark it. */
  function settle(from: string) {
    const read = parseNumber(from);
    const readable = read === null || !Number.isNaN(read);
    const parsed = steppers && readable && read !== null ? clamp(read) : read;
    setClamped(readable && parsed !== read);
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
    if (event.key === "Enter" && typed) settle(text);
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
    "flex w-control-md shrink-0 cursor-pointer items-center justify-center bg-muted text-muted transition-control first:rounded-l-xs first:border-r last:rounded-r-xs last:border-l hover:bg-state-hover hover:text-strong active:bg-state-pressed disabled:cursor-not-allowed disabled:bg-muted disabled:text-disabled pointer-coarse:w-control-lg",
  );

  const stepper = (direction: 1 | -1) => {
    const limit = direction > 0 ? max : min;
    return (
      <button
        type="button"
        // The field takes the arrow keys, so a keyboard has no need of these.
        tabIndex={-1}
        aria-label={direction > 0 ? incrementLabel : decrementLabel}
        aria-controls={inputId}
        disabled={
          (disabled ?? false) ||
          readOnly ||
          (limit !== undefined &&
            current !== null &&
            (direction > 0 ? current >= limit : current <= limit))
        }
        onClick={() => {
          stepBy(direction);
        }}
        className={stepperClasses}
      >
        <Icon icon={direction > 0 ? Plus : Minus} size="sm" />
      </button>
    );
  };

  const invalid =
    unreadable || clamped || (outOfRange && !editing)
      ? true
      : state["aria-invalid"];
  const marked = markShown && (!invalid || invalid === "false");
  const figure = (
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
        clamped ? clampedId : undefined,
        state["aria-describedby"],
      )}
      aria-invalid={invalid}
      form={form}
      onPointerDown={(event) => {
        pressed.current = event.currentTarget !== document.activeElement;
        entering.current = pressed.current;
        onPointerDown?.(event);
      }}
      onClick={(event) => {
        const el = event.currentTarget;
        if (
          selectOnClick &&
          entering.current &&
          el.selectionStart === el.selectionEnd
        )
          el.select();
        entering.current = false;
        onClick?.(event);
      }}
      value={display}
      onChange={(event) => {
        take(event.target.value);
      }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(
        bareInputClasses,
        "px-input-padding tabular-nums",
        size === "sm" && "px-2.5 text-sm pointer-coarse:text-input-text-touch",
        mixed && "placeholder:text-muted placeholder:italic",
        marked && "pr-input-icon-inset",
        // A centred figure stays where it is.
        steppers &&
          (marked ? "pl-input-icon-inset text-center" : "text-center"),
      )}
    />
  );

  const box = (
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
      {steppers ? stepper(-1) : null}
      {unit && unitPosition === "start" ? (
        <span
          id={unitId}
          className={cn(unitClasses, "border-r first:rounded-l-xs")}
        >
          {unit}
        </span>
      ) : null}
      {accepted === undefined ? (
        figure
      ) : (
        <div className="relative flex min-w-0 flex-1 items-center">
          {figure}
          <AcceptedMark shown={marked} label={acceptedLabel} />
        </div>
      )}
      {name ? (
        // The form gets the number, not the grouped text. Text that is not a
        // number goes as typed: the server can refuse it, not miss it.
        <input
          type="hidden"
          name={name}
          form={form}
          value={
            typed && Number.isNaN(parseNumber(text)) ? text : (current ?? "")
          }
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
      {steppers ? stepper(1) : null}
    </div>
  );
  return clamped ? (
    <>
      {box}
      <FieldError id={clampedId} role="alert">
        {invalidMessage ?? rangeMessage(min, max)}
      </FieldError>
    </>
  ) : (
    box
  );
}
