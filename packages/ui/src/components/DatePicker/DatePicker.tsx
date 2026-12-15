"use client";

import {
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import {
  type DateRange,
  dateMatchModifiers,
  type Matcher,
} from "@daypicker/react";
import { format, isValid, parse } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Popover as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { useValidity } from "../../lib/use-validity.ts";
import { fieldProps, useField } from "../Field/field-context.ts";
import { controlClasses } from "../Input/control-classes.ts";
import { Calendar } from "./Calendar.tsx";

/** How the design system writes a date: day, month, year (15 Dec 2026). */
export function formatDate(date: Date): string {
  return format(date, "d MMM yyyy");
}

const typedFormats = [
  "d MMM yyyy",
  "d MMMM yyyy",
  "d/M/yyyy",
  "d-M-yyyy",
  "d.M.yyyy",
  "yyyy-MM-dd",
];

/**
 * A date someone typed, day first: `13 Dec 2026`, `13 December 2026`,
 * `13/12/2026`, `13-12-2026`, `2026-12-13`. `null` for an empty field,
 * `undefined` for text that is not a date.
 */
export function parseDate(text: string): Date | null | undefined {
  const plain = text.trim().replace(/\s+/g, " ");
  if (plain === "") return null;
  for (const pattern of typedFormats) {
    const date = parse(plain, pattern, new Date(2000, 0, 1));
    if (isValid(date) && date.getFullYear() >= 1000) return date;
  }
  return undefined;
}

const rangeSeparator = " – ";

function formatRange(range: DateRange | undefined): string {
  if (!range?.from) return "";
  return range.to
    ? `${formatDate(range.from)}${rangeSeparator}${formatDate(range.to)}`
    : formatDate(range.from);
}

/** A typed range: two dates joined by an en dash or a hyphen with spaces. */
export function parseDateRange(text: string): DateRange | null | undefined {
  if (text.trim() === "") return null;
  const parts = text.split(/\s+[–-]\s+/);
  if (parts.length > 2) return undefined;
  const from = parseDate(parts[0] ?? "");
  const to = parts.length === 2 ? parseDate(parts[1] ?? "") : null;
  if (!from || to === undefined) return undefined;
  if (to && to < from) return { from: to, to: from };
  return { from, to: to ?? undefined };
}

interface SharedProps extends Omit<
  ComponentPropsWithRef<"input">,
  "value" | "defaultValue" | "onChange" | "type"
> {
  /** Days that cannot be chosen: dates, ranges, `{ before: date }`, a function. */
  disabledDays?: Matcher | Matcher[];
  /** Which day is today. Default: now. Set it in tests and stories. */
  today?: Date;
  /** The calendar button's name. Default "Choose date", or "Choose dates" for a range. */
  calendarLabel?: string;
  /**
   * What the browser says when a form is sent with text that is not a date, or
   * a day that can't be chosen.
   */
  invalidMessage?: string;
}

interface DateFieldProps<V> extends Omit<
  SharedProps,
  "disabledDays" | "today"
> {
  display: string;
  parseText: (text: string) => V | undefined;
  onCommit: (value: V) => void;
  renderCalendar: (close: () => void) => ReactNode;
  /** Called each time the calendar opens. */
  onCalendarOpen?: () => void;
  /** What a form submits: `[name, value]` pairs, sent as hidden inputs. */
  formValues: [name: string, value: string][];
}

/** The field and its calendar button, shared by both pickers. */
function DateField<V>({
  display,
  parseText,
  onCommit,
  renderCalendar,
  onCalendarOpen,
  calendarLabel = "Choose date",
  className,
  invalidMessage = "Enter a date that can be chosen, such as 15 Dec 2026.",
  ref,
  onBlur,
  onKeyDown,
  formValues,
  form,
  // The visible field never submits: it shows a formatted date. The hidden
  // inputs below send the value.
  name: _name,
  ...props
}: DateFieldProps<V>) {
  const field = useField();
  const generated = useId();
  const state = fieldProps(field, props);
  const inputId = state.id ?? generated;
  const input = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(input, ref);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  // What was typed is not a date that can be chosen; known once it is entered.
  const [refused, setRefused] = useState(false);
  const disabled = state.disabled;
  useValidity(input, refused ? invalidMessage : "");

  /** Take what was typed, or mark it. */
  function settle() {
    if (text === null) return;
    const parsed = parseText(text);
    setRefused(parsed === undefined);
    if (parsed === undefined) return;
    onCommit(parsed);
    setText(null);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    settle();
    onBlur?.(event);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    // Enter sends the form.
    if (!event.defaultPrevented && event.key === "Enter") settle();
  }

  return (
    <Primitive.Root
      open={open}
      onOpenChange={(next) => {
        if (next) onCalendarOpen?.();
        setOpen(next);
      }}
    >
      <Primitive.Anchor asChild>
        <div className={cn("relative", className)}>
          <input
            type="text"
            autoComplete="off"
            {...props}
            {...state}
            ref={mergedRef}
            id={inputId}
            aria-invalid={refused ? true : state["aria-invalid"]}
            form={form}
            value={text ?? display}
            onChange={(event) => {
              setText(event.target.value);
              setRefused(false);
            }}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={cn(
              controlClasses,
              "pr-control-md tabular-nums pointer-coarse:pr-control-lg",
            )}
          />
          {formValues.map(([key, v]) => (
            <input
              key={key}
              type="hidden"
              name={key}
              form={form}
              value={refused ? "" : v}
              disabled={disabled}
            />
          ))}
          <Primitive.Trigger asChild>
            <HintedButton
              label={calendarLabel}
              icon={CalendarDays}
              disabled={disabled}
              className="absolute inset-y-0 right-1 my-auto disabled:bg-transparent"
            />
          </Primitive.Trigger>
        </div>
      </Primitive.Anchor>
      <Primitive.Portal>
        <Primitive.Content
          align="start"
          sideOffset={floatingOffset}
          // Focus the chosen day, or today. Not with the calendar's own
          // `autoFocus`: it runs before a dialog around this field has let go
          // of the focus, and the dialog would take it back.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement)
              .querySelector<HTMLElement>("[role=grid] button[tabindex='0']")
              ?.focus();
          }}
          aria-label={calendarLabel}
          className={cn(
            sheetClasses,
            floatingMotion,
            "w-calendar-width bg-surface-raised p-3 pointer-coarse:w-auto",
          )}
        >
          {renderCalendar(() => {
            setOpen(false);
          })}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}

function canChoose(
  date: Date,
  disabledDays: Matcher | Matcher[] | undefined,
): boolean {
  return !disabledDays || !dateMatchModifiers(date, disabledDays);
}

/** A date as a form sends it: ISO `YYYY-MM-DD` in local time; empty for none. */
export function toISODate(date: Date | null | undefined): string {
  return date ? format(date, "yyyy-MM-dd") : "";
}

export interface DatePickerProps extends SharedProps {
  /** The chosen date, for a controlled picker. `null` is none. */
  value?: Date | null;
  /** In a form, the date is sent under this name as ISO `YYYY-MM-DD`. */
  name?: string;
  /** The starting date, for an uncontrolled picker. */
  defaultValue?: Date | null;
  /** Called with the chosen or typed date; `null` when the field is emptied. */
  onValueChange?: (value: Date | null) => void;
}

/**
 * A date field with a calendar in a popover. The field shows the date as day,
 * month, year (`13 Dec 2026`) and takes a typed date in that form or as
 * `13/12/2026`; the calendar button opens a `Calendar` on the chosen day, or
 * today. Choosing a day closes it and returns focus to the button. Show the
 * format in the Field's help text. Inside a `Field` it takes the field's id,
 * description and states.
 */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  disabledDays,
  today,
  name,
  ...props
}: DatePickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;

  function commit(next: Date | null) {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  }

  return (
    <DateField<Date | null>
      {...props}
      display={current ? formatDate(current) : ""}
      formValues={name ? [[name, toISODate(current)]] : []}
      parseText={(text) => {
        const date = parseDate(text);
        return date && !canChoose(date, disabledDays) ? undefined : date;
      }}
      onCommit={commit}
      renderCalendar={(close) => (
        <Calendar
          mode="single"
          // Choosing the chosen day keeps it; emptying the field clears it.
          required
          className="w-full"
          today={today}
          disabled={disabledDays}
          defaultMonth={current ?? today}
          selected={current ?? undefined}
          onSelect={(date) => {
            commit(date);
            close();
          }}
        />
      )}
    />
  );
}

export interface DateRangePickerProps extends SharedProps {
  /** The chosen range, for a controlled picker. `null` is none. */
  value?: DateRange | null;
  /** The starting range, for an uncontrolled picker. */
  defaultValue?: DateRange | null;
  /** Called as the range changes; `null` when the field is emptied. */
  onValueChange?: (value: DateRange | null) => void;
  /**
   * In a form, the range is sent as two ISO dates: `startName` and `endName`,
   * by default `<name>-start` and `<name>-end`.
   */
  name?: string;
  /** The form field for the first day. Default `<name>-start`. */
  startName?: string;
  /** The form field for the last day. Default `<name>-end`. */
  endName?: string;
}

/**
 * A date range field: `16 Dec 2026 – 20 Dec 2026`. The first
 * day chosen after opening starts a new range and the second ends it (in
 * either order); then the calendar closes.
 */
export function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  disabledDays,
  today,
  name,
  startName = name ? `${name}-start` : undefined,
  endName = name ? `${name}-end` : undefined,
  calendarLabel = "Choose dates",
  ...props
}: DateRangePickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  // The first click after opening starts a new range; the second ends it.
  const picking = useRef(false);

  function commit(next: DateRange | null) {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  }

  return (
    <DateField<DateRange | null>
      {...props}
      calendarLabel={calendarLabel}
      display={formatRange(current ?? undefined)}
      formValues={[
        ...(startName
          ? [[startName, toISODate(current?.from)] as [string, string]]
          : []),
        ...(endName
          ? [[endName, toISODate(current?.to)] as [string, string]]
          : []),
      ]}
      parseText={(text) => {
        const range = parseDateRange(text);
        const ends = [range?.from, range?.to].filter((d) => d !== undefined);
        return ends.every((d) => canChoose(d, disabledDays))
          ? range
          : undefined;
      }}
      onCommit={commit}
      onCalendarOpen={() => {
        picking.current = false;
      }}
      renderCalendar={(close) => (
        <Calendar
          mode="range"
          className="w-full"
          today={today}
          disabled={disabledDays}
          defaultMonth={current?.from ?? today}
          selected={current ?? undefined}
          onSelect={(range, day) => {
            if (!picking.current) {
              picking.current = true;
              commit({ from: day, to: undefined });
              return;
            }
            picking.current = false;
            commit(range ?? null);
            close();
          }}
        />
      )}
    />
  );
}
