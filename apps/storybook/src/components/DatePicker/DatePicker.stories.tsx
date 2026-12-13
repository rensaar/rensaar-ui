import { Calendar, DatePicker, DateRangePicker, Field } from "@rensaar/ui";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

// A fixed today keeps the stories, and their checks, the same every day.
const today = new Date(2026, 11, 13);
const day = (d: number) => new Date(2026, 11, d);

const meta = preview.meta({
  title: "Components/Forms/Date picker",
  component: DatePicker,
  args: { today },
  render: (args) => (
    <div className="max-w-xs pb-8">
      <Field label="Invoice date" help="Day, month, year: 13 Dec 2026.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Invoice date" });
    await expect(getComputedStyle(input).backgroundColor).toBe(
      rgb("color-surface"),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
    const grid = await screen.findByRole("grid", { name: "December 2026" });
    const sheet = grid.closest("[data-radix-popper-content-wrapper] > *");
    if (!(sheet instanceof HTMLElement)) throw new Error("no sheet");
    const s = getComputedStyle(sheet);
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    await expect(s.borderTopColor).toBe(rgb("color-divider"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    // Focus is on today, which carries the accent bar.
    const todayButton = screen.getByRole("button", { name: /\b13 December/ });
    await expect(todayButton).toHaveFocus();
    const bar = getComputedStyle(todayButton, "::after");
    await expect(px(bar.width)).toBe(token("calendar-today-width"));
    await expect(bar.backgroundColor).toBe(rgb("color-accent"));
    await expect(px(bar.borderTopLeftRadius)).toBe(0);
    // Arrows move by day; Enter chooses and closes.
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{Enter}");
    await expect(screen.queryByRole("grid")).toBeNull();
    await expect(input).toHaveValue("16 Dec 2026");
  },
});

export const Chosen = meta.story({
  args: { defaultValue: day(16) },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
    const chosen = await screen.findByRole("button", { name: /\b16 December/ });
    const s = getComputedStyle(chosen);
    await expect(s.backgroundColor).toBe(rgb("color-accent"));
    await expect(s.color).toBe(rgb("color-bg"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    const outside = screen.getByRole("button", { name: /\b30 November/ });
    await expect(getComputedStyle(outside).color).toBe(rgb("color-text-muted"));
  },
});

export const Typed = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "5/1/2027");
    await userEvent.tab();
    await expect(input).toHaveValue("5 Jan 2027");
  },
});

export const FutureOnly = meta.story({
  name: "Disabled days",
  args: { disabledDays: { before: today } },
  render: (args) => (
    <div className="max-w-xs pb-8">
      <Field label="Site visit" help="From today on.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
    const past = await screen.findByRole("button", { name: /\b12 December/ });
    await expect(past).toBeDisabled();
  },
});

export const Invalid = meta.story({
  render: (args) => (
    <div className="max-w-xs pb-8">
      <Field label="Invoice date" error="Enter a date as 13 Dec 2026.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await expect(input).toBeInvalid();
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-error"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true, defaultValue: day(16) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Choose date" }),
    ).toBeDisabled();
  },
});

export const Range = meta.story({
  render: () => (
    <div className="max-w-xs pb-8">
      <Field label="Commissioning window">
        <DateRangePicker today={today} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
    await userEvent.click(
      await screen.findByRole("button", { name: /\b16 December/ }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: /\b20 December/ }),
    );
    await expect(screen.queryByRole("grid")).toBeNull();
    await expect(canvas.getByRole("textbox")).toHaveValue(
      "16 Dec 2026 – 20 Dec 2026",
    );
    // Reopen: the days between are tinted accent-100.
    await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
    const middle = await screen.findByRole("button", { name: /\b18 December/ });
    await expect(getComputedStyle(middle).backgroundColor).toBe(
      rgb("color-accent-100"),
    );
    await expect(getComputedStyle(middle).color).toBe(rgb("color-accent-800"));
  },
});

/**
 * In a plain `<form>`, give the picker a `name`: the form sends the date as
 * ISO `YYYY-MM-DD`, not the text shown. A range sends `<name>-start` and
 * `<name>-end` (or `startName` and `endName`).
 */
export const InAForm = meta.story({
  render: () => (
    <form aria-label="Invoice" className="grid max-w-xs gap-4 pb-8">
      <Field label="Invoice date">
        <DatePicker name="issued" today={today} defaultValue={day(13)} />
      </Field>
      <Field label="Service period">
        <DateRangePicker
          name="period"
          today={today}
          defaultValue={{ from: day(1), to: day(31) }}
        />
      </Field>
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>("form", {
      name: "Invoice",
    });
    await expect([...new FormData(form).entries()]).toEqual([
      ["issued", "2026-12-13"],
      ["period-start", "2026-12-01"],
      ["period-end", "2026-12-31"],
    ]);
  },
});

export const InlineCalendar = meta.story({
  name: "Calendar",
  render: () => (
    <Calendar
      mode="range"
      today={today}
      defaultMonth={today}
      selected={{ from: day(16), to: day(20) }}
    />
  ),
  play: async ({ canvas }) => {
    const heads = canvas.getAllByRole("columnheader", { hidden: true });
    await expect(heads[0]).toHaveTextContent("Mo");
    const d = canvas.getByRole("button", { name: /\b14 December/ });
    await expect(d.getBoundingClientRect().width).toBe(
      d.getBoundingClientRect().height,
    );
  },
});

const OpenOn = () => (
  <div className="max-w-xs pb-8">
    <Field label="Invoice date">
      <DatePicker today={today} defaultValue={day(16)} />
    </Field>
  </div>
);

const openPicker = async ({
  canvas,
}: {
  canvas: { getByRole: typeof screen.getByRole };
}) => {
  await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
  await screen.findByRole("grid");
};

export const Mobile = meta.story({
  render: OpenOn,
  globals: atMobile,
  play: async (context) => {
    await openPicker(context);
    // Days grow to the 44px touch target where the pointer is coarse; the
    // calendar still fits a 360px screen.
    const grid = screen.getByRole("grid");
    await expect(grid.getBoundingClientRect().right).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});
export const Tablet = meta.story({
  render: OpenOn,
  globals: atTablet,
  play: openPicker,
});
export const Desktop = meta.story({
  render: OpenOn,
  globals: atDesktop,
  play: openPicker,
});
