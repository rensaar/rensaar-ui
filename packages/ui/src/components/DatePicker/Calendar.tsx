"use client";

import { useEffect, useRef } from "react";
import {
  DayPicker,
  type DayButtonProps,
  type DayPickerProps,
} from "@daypicker/react";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { buttonVariants } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";

/**
 * A day: a `target-min` square (44px on touch) in `font-dense`, tabular.
 * Hover fills `accent-100` like a page link; the chosen day, or a range's
 * ends, fill `accent` with the number in `bg`; the days between take
 * `accent-100` with `accent-800`. Today carries a `calendar-today-width`
 * accent bar, `tab-indicator` thick, `calendar-today-offset` above the foot.
 */
function CalendarDay({
  day: _day,
  modifiers,
  className: _className,
  ...props
}: DayButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // DayPicker moves focus by flagging the day; the default button does this.
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);
  const chosen = modifiers.selected && !modifiers.range_middle;
  return (
    <button
      ref={ref}
      {...props}
      className={cn(
        "relative flex size-min cursor-pointer items-center justify-center border-0 bg-transparent p-0",
        "font-dense text-data text-ink tabular-nums",
        "hover:bg-accent-100 hover:text-accent-700 focus-visible:-outline-offset-2",
        "disabled:pointer-events-none pointer-coarse:size-touch",
        modifiers.outside && "text-muted",
        modifiers.range_middle && "bg-accent-100 text-accent-800",
        chosen && "bg-accent text-bg hover:bg-accent hover:text-bg",
        modifiers.today &&
          "after:absolute after:bottom-calendar-today-offset after:left-1/2 after:h-tab-indicator after:w-calendar-today-width after:-translate-x-1/2 after:bg-accent",
        modifiers.today && chosen && "after:bg-bg",
      )}
    />
  );
}

function Chevron({ orientation }: { orientation?: string }) {
  return (
    <Icon
      icon={orientation === "left" ? ChevronLeft : ChevronRight}
      size="iconButton"
    />
  );
}

export type CalendarProps = DayPickerProps;

const navButton = cn(
  buttonVariants({ variant: "ghost", size: "icon" }),
  "disabled:pointer-events-none",
);

/**
 * `.calendar`: a month of square days, Monday first, with the days of the
 * months around it in `muted`. The month title is Barlow Condensed 16px
 * between ghost icon buttons; weekday heads are `table-head`, two letters.
 * Screen readers skip the heads: each day is named by its full date. Arrows move by day and week, Page Up
 * and Down by month, Home and End to the week's ends. Takes every DayPicker
 * prop: `mode`, `selected`, `onSelect`, `disabled`, `today`, …
 */
export function Calendar({ className, ...props }: CalendarProps) {
  return (
    <DayPicker
      weekStartsOn={1}
      showOutsideDays
      navLayout="around"
      formatters={{
        formatWeekdayName: (date) => format(date, "EEEEEE"),
      }}
      // Day first, as Rensaar writes dates, and with the number shown on the
      // button as a word of its name: "Today, Sunday 13 December 2026".
      labels={{
        labelDayButton: (date, modifiers) =>
          [
            modifiers.today ? "Today" : null,
            format(date, "EEEE d MMMM yyyy"),
            modifiers.selected ? "selected" : null,
          ]
            .filter(Boolean)
            .join(", "),
      }}
      components={{ Chevron, DayButton: CalendarDay }}
      classNames={{
        root: cn("inline-block font-body text-ink", className),
        // The month is exactly as wide as its grid: the title row is centred
        // above it, clear of the two chevrons pinned to its ends, so the
        // calendar never grows past seven days (and fits a 360px screen).
        months: "relative",
        month: "relative",
        month_caption:
          "mb-2 flex min-h-min items-center justify-center px-min pointer-coarse:min-h-touch pointer-coarse:px-touch",
        caption_label: "font-heading text-heading-5 font-semibold text-ink",
        button_previous: cn(navButton, "absolute top-0 left-0"),
        button_next: cn(navButton, "absolute top-0 right-0"),
        month_grid: "border-collapse",
        weekdays: "",
        weekday:
          "w-min p-0 pb-1 text-center font-body text-table-head font-normal text-muted uppercase pointer-coarse:w-touch",
        weeks: "",
        week: "",
        day: "p-0",
        hidden: "invisible",
      }}
      {...props}
    />
  );
}
