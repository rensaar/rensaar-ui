import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { hydrate, typeEarly } from "../../../test/hydrate.ts";
import { Field } from "../Field/Field.tsx";
import { Calendar } from "./Calendar.tsx";
import {
  DatePicker,
  DateRangePicker,
  formatDate,
  parseDate,
  parseDateRange,
  toISODate,
} from "./DatePicker.tsx";

const today = new Date(2026, 11, 13);
const day = (d: number) => new Date(2026, 11, d);

describe("formatDate and parseDate", () => {
  it("writes day, month, year", () => {
    expect(formatDate(day(3))).toBe("3 Dec 2026");
  });

  it("reads typed dates day first, in several forms", () => {
    for (const text of [
      "13 Dec 2026",
      "13 december 2026",
      "13/12/2026",
      "13-12-2026",
      "13.12.2026",
      "2026-12-13",
      "  13   Dec 2026 ",
    ]) {
      expect(parseDate(text), text).toEqual(today);
    }
    expect(parseDate("")).toBeNull();
    expect(parseDate("31/02/2026")).toBeUndefined();
    expect(parseDate("tomorrow")).toBeUndefined();
  });

  it("reads a typed range, in either order", () => {
    expect(parseDateRange("16 Dec 2026 – 20 Dec 2026")).toEqual({
      from: day(16),
      to: day(20),
    });
    expect(parseDateRange("20/12/2026 - 16/12/2026")).toEqual({
      from: day(16),
      to: day(20),
    });
    expect(parseDateRange("16 Dec 2026")).toEqual({
      from: day(16),
      to: undefined,
    });
    expect(parseDateRange("16 Dec – soon")).toBeUndefined();
  });
});

describe("Calendar", () => {
  it("starts on Monday with two-letter heads, and names each day in full", () => {
    render(<Calendar mode="single" today={today} defaultMonth={today} />);
    const heads = screen.getAllByRole("columnheader", { hidden: true });
    expect(heads.map((h) => h.textContent)).toEqual([
      "Mo",
      "Tu",
      "We",
      "Th",
      "Fr",
      "Sa",
      "Su",
    ]);
    expect(heads[0]?.closest("thead")).toHaveAttribute("aria-hidden", "true");
    expect(
      screen.getByRole("button", { name: /\b14 December/ }),
    ).toHaveAccessibleName("Monday 14 December 2026");
  });

  it("says which day is today and which is chosen", () => {
    render(
      <Calendar
        mode="single"
        today={today}
        defaultMonth={today}
        selected={day(16)}
      />,
    );
    const todayButton = screen.getByRole("button", { name: /\b13 December/ });
    expect(todayButton).toHaveAccessibleName("Today, Sunday 13 December 2026");
    const chosen = screen.getByRole("button", { name: /\b16 December/ });
    expect(chosen).toHaveAccessibleName("Wednesday 16 December 2026, selected");
  });
});

describe("DatePicker", () => {
  it("opens a calendar on today, closes on a chosen day and shows it as d MMM yyyy", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field label="Invoice date" help="Day, month, year.">
        <DatePicker today={today} onValueChange={onValueChange} />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Invoice date" });
    expect(input).toHaveAccessibleDescription("Day, month, year.");
    await user.click(screen.getByRole("button", { name: "Choose date" }));
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeVisible();
    // Focus goes to today, so the arrows work at once.
    expect(screen.getByRole("button", { name: /\b13 December/ })).toHaveFocus();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(day(14));
    expect(screen.queryByRole("grid")).toBeNull();
    expect(input).toHaveValue("14 Dec 2026");
  });

  it("takes a typed date when the field loses focus, and keeps text that is not a date", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="Invoice date"
        today={today}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("textbox");
    await user.type(input, "5/1/2027");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2027, 0, 5));
    expect(input).toHaveValue("5 Jan 2027");
    await user.clear(input);
    await user.type(input, "soon");
    await user.tab();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("soon");
  });

  it("does not let you choose a disabled day", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="Site visit"
        today={today}
        disabledDays={{ before: today }}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Choose date" }));
    const past = screen.getByRole("button", { name: /\b12 December/ });
    expect(past).toBeDisabled();
    await user.click(past);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("DateRangePicker", () => {
  it("chooses two ends, then closes and shows the range", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Commissioning window"
        today={today}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Choose dates" }));
    await user.click(screen.getByRole("button", { name: /\b16 December/ }));
    expect(screen.getByRole("grid")).toBeVisible();
    await user.click(screen.getByRole("button", { name: /\b20 December/ }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: day(16),
      to: day(20),
    });
    expect(screen.queryByRole("grid")).toBeNull();
    expect(screen.getByRole("textbox")).toHaveValue(
      "16 Dec 2026 – 20 Dec 2026",
    );
  });

  it("starts a new range on the first click after reopening, in either order", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Commissioning window"
        today={today}
        defaultValue={{ from: day(16), to: day(20) }}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Choose dates" }));
    await user.click(screen.getByRole("button", { name: /\b10 December/ }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: day(10),
      to: undefined,
    });
    await user.click(screen.getByRole("button", { name: /\b4 December/ }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: day(4),
      to: day(10),
    });
    expect(screen.queryByRole("grid")).toBeNull();
  });
});

describe("in a form", () => {
  it("DatePicker sends an ISO date, not the formatted text", async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Test">
        <DatePicker aria-label="Due" name="due" today={today} />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>("form", { name: "Test" });
    expect(new FormData(form).get("due")).toBe("");
    await user.type(
      screen.getByRole("textbox", { name: "Due" }),
      "31 Dec 2026",
    );
    await user.tab();
    expect(new FormData(form).getAll("due")).toEqual(["2026-12-31"]);
  });

  it("DateRangePicker sends the first and last day", () => {
    render(
      <form aria-label="Test">
        <DateRangePicker
          aria-label="Period"
          name="period"
          today={today}
          defaultValue={{
            from: new Date(2026, 11, 1),
            to: new Date(2026, 11, 31),
          }}
        />
      </form>,
    );
    const data = new FormData(
      screen.getByRole<HTMLFormElement>("form", { name: "Test" }),
    );
    expect([...data.entries()]).toEqual([
      ["period-start", "2026-12-01"],
      ["period-end", "2026-12-31"],
    ]);
  });

  it("toISODate keeps the local calendar day", () => {
    expect(toISODate(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
    expect(toISODate(null)).toBe("");
  });
});

describe("DatePicker, before React runs the page", () => {
  const date = () => screen.getByRole<HTMLInputElement>("textbox");

  it("keeps a date still being typed, and takes it on leaving", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await hydrate(
      <DatePicker
        aria-label="Due"
        today={today}
        onValueChange={onValueChange}
      />,
      () => {
        typeEarly(date(), "15/12/2026");
      },
    );
    expect(date()).toHaveValue("15/12/2026");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.tab();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(day(15));
  });

  it("takes the date when the person has already left the field", async () => {
    const onValueChange = vi.fn();
    await hydrate(
      <DatePicker
        aria-label="Due"
        today={today}
        onValueChange={onValueChange}
      />,
      () => {
        typeEarly(date(), "15/12/2026");
        date().blur();
      },
    );
    expect(date()).toHaveValue("15 Dec 2026");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(day(15));
  });
});
