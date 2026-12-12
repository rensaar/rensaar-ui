"use client";

import {
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useState,
} from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { joinIds, useField } from "../Field/field-context.ts";
import { Icon } from "../Icon/Icon.tsx";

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

/** Round away floating-point noise from stepping (0.1 + 0.2). */
function roundToStep(value: number, step: number): number {
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number(value.toFixed(decimals));
}

export interface NumberInputProps extends Omit<
  ComponentPropsWithRef<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step"
> {
  /** The value, for a controlled field. `null` is empty. */
  value?: number | null;
  /** The starting value, for an uncontrolled field. */
  defaultValue?: number | null;
  /** Called with the number whenever it changes; `null` when emptied. Not called while the text is not a number. */
  onValueChange?: (value: number | null) => void;
  /** The unit, outside the figure: `MW`, `kV`, `°`, `₹`. */
  unit?: ReactNode;
  /** `end` (the default) for units; `start` for a currency sign. */
  unitPosition?: "start" | "end";
  min?: number;
  max?: number;
  /** How far Arrow Up and Down and the steppers move the value. Default 1. */
  step?: number;
  /** Decimal places to show when the field loses focus. Default: as typed. */
  fractionDigits?: number;
  /** Show the − and + buttons. For small counts and settings, not amounts. */
  steppers?: boolean;
  /** The − button's name. Name the field: "Decrease capacity". */
  decrementLabel?: string;
  /** The + button's name. Name the field: "Increase capacity". */
  incrementLabel?: string;
}

/**
 * `.number`: a field for a quantity. Figures in `font-dense` with tabular
 * numerals, right-aligned; the unit in `muted` outside the figure; optional
 * square steppers divided by the control edge. The unit is read out with
 * the field (it describes the input). People can type with or
 * without commas; the figure is grouped the Indian way (4,82,500) when the
 * field loses focus. Arrow Up and Down step the value within `min`–`max`.
 * Inside a `Field` it takes the field's id, description and states.
 */
export function NumberInput({
  value,
  defaultValue = null,
  onValueChange,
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
  id,
  "aria-describedby": describedBy,
  onBlur,
  onFocus,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const field = useField();
  const generated = useId();
  const inputId = id ?? field?.id ?? generated;
  const unitId = `${inputId}-unit`;
  const controlled = value !== undefined;
  const [inner, setInner] = useState<number | null>(defaultValue);
  const current = controlled ? value : inner;
  const shown = (n: number | null) =>
    n === null ? "" : format(n, fractionDigits);
  const [text, setText] = useState(() => shown(current));
  const [editing, setEditing] = useState(false);
  // Follow a controlled value while the person is not typing.
  const display = editing ? text : shown(current);
  const disabled = props.disabled ?? field?.disabled;

  function commit(next: number | null) {
    if (!controlled) setInner(next);
    if (next !== current) onValueChange?.(next);
  }

  function clamp(n: number): number {
    return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  }

  function stepBy(direction: 1 | -1) {
    const parsed = parseNumber(text);
    const base =
      editing && parsed !== null && !Number.isNaN(parsed)
        ? parsed
        : (current ?? min ?? 0);
    const next = clamp(roundToStep(base + direction * step, step));
    commit(next);
    setText(editing ? String(next) : shown(next));
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    setEditing(true);
    setText(current === null ? "" : String(current));
    onFocus?.(event);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    setEditing(false);
    const parsed = parseNumber(text);
    if (parsed === null || !Number.isNaN(parsed)) commit(parsed);
    onBlur?.(event);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      stepBy(event.key === "ArrowUp" ? 1 : -1);
    }
  }

  const unitClasses = "flex items-center font-body text-input-text text-muted";
  const stepperClasses =
    "flex w-min shrink-0 cursor-pointer items-center justify-center border-l border-control text-ink hover:bg-ink/7 active:bg-ink/14 focus-visible:-outline-offset-2 in-aria-disabled:opacity-100 pointer-coarse:w-touch";

  return (
    <div
      // The whole box is the control: when it is disabled, the base layer
      // fades it, and its unit and steppers count as part of an inactive control.
      aria-disabled={disabled ? true : undefined}
      className={cn(
        "flex min-h-min items-stretch border border-control bg-surface hover:border-ink",
        "has-focus-visible:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-0 has-focus-visible:outline-accent has-focus-visible:outline-solid",
        "has-aria-invalid:border-error has-aria-invalid:outline-error",
        "pointer-coarse:min-h-touch",
        className,
      )}
    >
      {unit && unitPosition === "start" ? (
        <span
          id={unitId}
          className={cn(unitClasses, "pl-input-padding-inline")}
        >
          {unit}
        </span>
      ) : null}
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        id={inputId}
        aria-describedby={joinIds(
          unit ? unitId : undefined,
          describedBy,
          field?.describedBy,
        )}
        aria-invalid={
          props["aria-invalid"] ?? (field?.invalid ? true : undefined)
        }
        required={props.required ?? field?.required}
        {...props}
        disabled={disabled}
        value={display}
        onChange={(event) => {
          setText(event.target.value);
          const parsed = parseNumber(event.target.value);
          if (parsed === null || !Number.isNaN(parsed)) commit(parsed);
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="min-w-0 flex-1 border-0 bg-transparent px-input-padding-inline py-input-padding-block text-right font-dense text-data text-ink tabular-nums caret-accent outline-none disabled:opacity-100 pointer-coarse:text-input-text-touch"
      />
      {unit && unitPosition === "end" ? (
        <span
          id={unitId}
          className={cn(unitClasses, "pr-input-padding-inline")}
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
              (min !== undefined && current !== null && current <= min)
            }
            onClick={() => {
              stepBy(-1);
            }}
            className={stepperClasses}
          >
            <Icon icon={Minus} size="button" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={incrementLabel}
            aria-controls={inputId}
            disabled={
              (disabled ?? false) ||
              (max !== undefined && current !== null && current >= max)
            }
            onClick={() => {
              stepBy(1);
            }}
            className={stepperClasses}
          >
            <Icon icon={Plus} size="button" />
          </button>
        </>
      ) : null}
    </div>
  );
}
