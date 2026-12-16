import { textStyle } from "@rensaar/tokens";
import { Calendar, DatePicker, DateRangePicker, Field } from "@rensaar/ui";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

// A fixed today keeps the stories, and their checks, the same every day.
const today = new Date(2026, 11, 13);
const day = (d: number) => new Date(2026, 11, d);

const meta = preview.meta({
  title: "Components/Forms/Date picker",
  component: DatePicker,
  args: { today },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Invoice date" help="Such as 15 Dec 2026.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
});

const openPicker = async ({
  canvas,
}: {
  canvas: { getByRole: typeof screen.getByRole };
}) => {
  await userEvent.click(
    canvas.getByRole("button", { name: /^Choose dates?$/ }),
  );
  await screen.findByRole("grid");
};

const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

/** The approved DatePicker card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Field label="Billing period" help="Type dates or pick them">
        <DateRangePicker
          today={day(15)}
          defaultValue={{ from: day(1), to: day(15) }}
        />
      </Field>
    </div>
  ),
  play: openPicker,
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Invoice date" });
    await expect(getComputedStyle(input).backgroundColor).toBe(
      rgb("color-surface"),
    );
    await expect(px(getComputedStyle(input).height)).toBe(token("control-md"));
    const button = canvas.getByRole("button", { name: "Choose date" });
    // The button is inside the field, at its end.
    const gap =
      input.getBoundingClientRect().right -
      button.getBoundingClientRect().right;
    await expect(gap).toBe(token("space-1"));
    await userEvent.click(button);
    const grid = await screen.findByRole("grid", { name: "December 2026" });
    const sheet = grid.closest("[data-radix-popper-content-wrapper] > *");
    if (!(sheet instanceof HTMLElement)) throw new Error("no sheet");
    const s = getComputedStyle(sheet);
    await expect(s.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(px(s.borderTopLeftRadius)).toBe(token("space-2"));
    await expect(px(s.width)).toBe(token("calendar-width"));
    // Focus is on today, in the brand colour.
    const todayButton = screen.getByRole("button", { name: /\b13 December/ });
    await expect(todayButton).toHaveFocus();
    await expect(todayButton).toHaveAccessibleName(/^Today/);
    const t = getComputedStyle(todayButton);
    await expect(t.color).toBe(rgb("color-brand-text"));
    await expect(t.fontWeight).toBe("600");
    await expect(t.fontVariantNumeric).toBe("tabular-nums");
    // Arrows move by day; Enter chooses, closes and returns focus.
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{Enter}");
    await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
    await expect(input).toHaveValue("16 Dec 2026");
    await waitFor(() => expect(button).toHaveFocus());
  },
});

export const Chosen = meta.story({
  args: { defaultValue: day(16) },
  play: async ({ canvas }) => {
    await openPicker({ canvas });
    const chosen = screen.getByRole("button", { name: /\b16 December/ });
    const s = getComputedStyle(chosen);
    await expect(s.backgroundColor).toBe(rgb("color-brand"));
    await expect(s.color).toBe(rgb("color-text-on-brand"));
    await expect(px(s.height)).toBe(token("control-md"));
    const outside = screen.getByRole("button", { name: /\b30 November/ });
    await expect(getComputedStyle(outside).color).toBe(rgb("color-text-muted"));
  },
});

export const EscapeCloses = meta.story({
  play: async ({ canvas }) => {
    await openPicker({ canvas });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
    await expect(
      canvas.getByRole("button", { name: "Choose date" }),
    ).toHaveFocus();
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

export const DisabledDays = meta.story({
  args: { disabledDays: { before: today } },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Site visit" help="From today on.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await openPicker({ canvas });
    const past = screen.getByRole("button", { name: /\b12 December/ });
    await expect(past).toBeDisabled();
    await expect(getComputedStyle(past).color).toBe(rgb("color-text-disabled"));
  },
});

export const WithError = meta.story({
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Invoice date" error="Enter a date such as 15 Dec 2026.">
        <DatePicker {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await expect(input).toBeInvalid();
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-danger"),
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
    <div className="max-w-popover-width">
      <Field label="Commissioning window">
        <DateRangePicker today={today} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await openPicker({ canvas });
    await userEvent.click(
      screen.getByRole("button", { name: /\b16 December/ }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: /\b20 December/ }),
    );
    await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
    await expect(canvas.getByRole("textbox")).toHaveValue(
      "16 Dec 2026 – 20 Dec 2026",
    );
    // Reopen: the two ends are filled and the days between are tinted.
    await openPicker({ canvas });
    const middle = screen.getByRole("button", { name: /\b18 December/ });
    await settled(middle);
    await expect(getComputedStyle(middle).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    // One band, with no gaps at the corners.
    await expect(px(getComputedStyle(middle).borderTopLeftRadius)).toBe(0);
    for (const name of [/\b16 December/, /\b20 December/]) {
      const end = screen.getByRole("button", { name });
      await expect(getComputedStyle(end).backgroundColor).toBe(
        rgb("color-brand"),
      );
    }
  },
});

/**
 * In a plain `<form>`, give the picker a `name`: the form sends the date as
 * ISO `YYYY-MM-DD`, not the text shown. A range sends `<name>-start` and
 * `<name>-end` (or `startName` and `endName`).
 */
export const InAForm = meta.story({
  render: () => (
    <form aria-label="Invoice" className="grid max-w-popover-width gap-5">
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
    const [monday] = heads;
    if (!monday) throw new Error("no weekdays");
    await expect(monday).toHaveTextContent("Mo");
    const m = getComputedStyle(monday);
    await expect(m.fontSize).toBe(textStyle["text-2xs"].fontSize);
    await expect(m.fontWeight).toBe("500");
    await expect(m.color).toBe(rgb("color-text-muted"));
    await userEvent.click(canvas.getByRole("button", { name: /next month/i }));
    await expect(
      canvas.getByRole("grid", { name: "January 2027" }),
    ).toBeVisible();
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(hasCoarseRule("pointer-coarse:size-touch", "width")).toBe(
      true,
    );
    // The month is as wide as its days, so that it fits a phone.
    await expect(
      hasCoarseRule("pointer-coarse:table-auto", "table-layout"),
    ).toBe(true);
  },
});

const OpenOn = () => (
  <div className="max-w-popover-width">
    <Field label="Invoice date">
      <DatePicker today={today} defaultValue={day(16)} />
    </Field>
  </div>
);

export const Mobile = meta.story({
  render: OpenOn,
  globals: atMobile,
  play: async (context) => {
    await openPicker(context);
    const grid = screen.getByRole("grid").getBoundingClientRect();
    await expect(grid.left).toBeGreaterThanOrEqual(0);
    await expect(grid.right).toBeLessThanOrEqual(window.innerWidth);
  },
});
export const Tablet = meta.story({
  render: OpenOn,
  globals: atTablet,
  play: openPicker,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: OpenOn,
  globals: atDesktop,
  play: openPicker,
});
