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
import { buttonVariants } from "../Button/index.ts";
import { Icon } from "../Icon/Icon.tsx";

/**
 * A day. The chosen day, or a range's two ends, are filled; the days between
 * are tinted and join up. Today is semibold in the brand colour.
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
        "flex h-control-md w-full cursor-pointer items-center justify-center rounded-sm",
        "font-sans text-sm text-default tabular-nums",
        "hover:bg-state-hover focus-visible:focus-inside",
        "disabled:pointer-events-none disabled:text-disabled pointer-coarse:size-touch",
        // Muted, not the disabled colour: these days can be chosen.
        modifiers.outside && "text-muted",
        modifiers.today && "font-semibold text-brand-text",
        modifiers.range_middle && "rounded-none bg-brand-subtle",
        chosen &&
          "bg-brand font-semibold text-on-brand shadow-button-primary hover:bg-brand-hover focus-visible:outline-offset-0",
      )}
    />
  );
}

function Chevron({ orientation }: { orientation?: string }) {
  return <Icon icon={orientation === "left" ? ChevronLeft : ChevronRight} />;
}

export type CalendarProps = DayPickerProps;

const navButton = cn(
  buttonVariants({ variant: "ghost", size: "sm", iconOnly: true }),
  "disabled:pointer-events-none pointer-coarse:size-touch",
);

/**
 * A month of days, Monday first, with the ends of the months around it.
 * Screen readers skip the two-letter weekday heads: each day is named by its
 * full date. Arrows move by day and week, Page Up and Down by month, Home
 * and End to the week's ends. Takes every DayPicker prop: `mode`,
 * `selected`, `onSelect`, `disabled`, `today`, …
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
        root: cn(
          // On touch screens it is as wide as seven 44px days.
          "w-calendar-width max-w-full font-sans pointer-coarse:w-fit",
          className,
        ),
        // The title sits between two buttons pinned to the row's ends.
        months: "relative",
        month: "relative",
        month_caption:
          "mb-2 flex h-control-sm items-center justify-center pointer-coarse:h-touch",
        caption_label: "text-md font-semibold text-strong",
        button_previous: cn(navButton, "absolute top-0 left-0"),
        button_next: cn(navButton, "absolute top-0 right-0"),
        month_grid:
          // Touch: as wide as its 44px days. A fixed table in a fit-content box
          // would have no width to share out.
          "w-full table-fixed border-separate border-spacing-0.5 pointer-coarse:w-auto pointer-coarse:table-auto pointer-coarse:border-spacing-x-0",
        weekdays: "",
        weekday: "py-1 text-center text-2xs font-medium text-muted",
        weeks: "",
        week: "",
        day: "p-0",
        hidden: "invisible",
      }}
      {...props}
    />
  );
}
