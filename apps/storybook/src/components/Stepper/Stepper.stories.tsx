import { Stepper } from "@rensaar/ui";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const steps = [
  { label: "Boundary" },
  { label: "Modules" },
  { label: "Strings" },
  { label: "Review" },
];

const meta = preview.meta({
  title: "Components/Navigation/Stepper",
  component: Stepper,
  args: { "aria-label": "New project", steps, current: 2 },
});

const marker = (item: Element | undefined): HTMLElement => {
  const m = item?.querySelector<HTMLElement>(".size-step-size");
  if (!m) throw new Error("no marker");
  return m;
};

const words = {
  openLabel: ", not started",
  lockedLabel: ", locked until the steps before it are done",
};

/** The approved Stepper card, rebuilt from the component: done, done, current, open, locked. */
export const Card = meta.story({
  args: {
    ...words,
    current: undefined,
    steps: [
      { label: "Boundary", state: "done" },
      { label: "Modules", state: "done" },
      { label: "Strings", state: "current" },
      { label: "Inverters", state: "open" },
      { label: "Review", state: "locked" },
    ],
    onStepSelect: fn(),
  },
});

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items[2]).toHaveAttribute("aria-current", "step");
    // Current: its number in brand text, inside a halo.
    const current = getComputedStyle(marker(items[2]));
    await expect(current.color).toBe(rgb("color-brand-text"));
    await expect(px(current.width)).toBe(token("step-size"));
    await expect(current.boxShadow).not.toBe("none");
    // Done: a check on brand, and a brand line onwards.
    const done = getComputedStyle(marker(items[0]));
    await expect(done.backgroundColor).toBe(rgb("color-brand"));
    await expect(done.color).toBe(rgb("color-text-on-brand"));
    await expect(canvas.getByText("Boundary")).toHaveTextContent(
      "Boundary, done",
    );
    const line = items[0]?.querySelector(".h-px");
    if (!line) throw new Error("no line");
    await expect(getComputedStyle(line).backgroundColor).toBe(
      rgb("color-brand"),
    );
    const next = items[2]?.querySelector(".h-px");
    if (!next) throw new Error("no line");
    await expect(getComputedStyle(next).backgroundColor).toBe(
      rgb("color-border-strong"),
    );
    // To come: muted, and locked.
    const upcoming = getComputedStyle(marker(items[3]));
    await expect(upcoming.color).toBe(rgb("color-text-muted"));
    await expect(upcoming.borderTopStyle).toBe("dashed");
    await expect(upcoming.borderTopColor).toBe(rgb("color-border-strong"));
    await expect(getComputedStyle(canvas.getByText("Review")).color).toBe(
      rgb("color-text-muted"),
    );
    // Every label shows from 600px up.
    await expect(
      canvas.getByText("Modules").getBoundingClientRect().width,
    ).toBeGreaterThan(1);
    const label = getComputedStyle(canvas.getByText("Strings"));
    await expect(label.color).toBe(rgb("color-text-strong"));
    await expect(label.fontWeight).toBe("500");
  },
});

export const FirstStep = meta.story({ args: { current: 0 } });
export const LastStep = meta.story({ args: { current: 3 } });

export const WithHints = meta.story({
  args: {
    steps: [
      { label: "Boundary" },
      { label: "Modules", hint: "Table and inverter" },
      { label: "Strings" },
      { label: "Review", hint: "Optional" },
    ],
    current: 1,
  },
  globals: atDesktop,
  play: async ({ canvas }) => {
    const hint = getComputedStyle(canvas.getByText("Optional"));
    const label = getComputedStyle(canvas.getByText("Review"));
    await expect(px(hint.fontSize)).toBeLessThan(px(label.fontSize));
  },
});

function GoBack() {
  const [current, setCurrent] = useState(2);
  return (
    <Stepper
      aria-label="New project"
      steps={steps}
      current={current}
      onStepSelect={setCurrent}
    />
  );
}

export const BackToADoneStep = meta.story({
  render: () => <GoBack />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
    const back = canvas.getByRole("button", { name: /^Modules\b.*done/ });
    await userEvent.tab();
    await userEvent.tab();
    await expect(back).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const items = canvas.getAllByRole("listitem");
    await expect(items[1]).toHaveAttribute("aria-current", "step");
    await expect(canvas.getAllByRole("button")).toHaveLength(1);
  },
});

/** Someone who finished three steps, then went back to the first. */
function WentBackWizard() {
  const [current, setCurrent] = useState(0);
  const finished = 3;
  return (
    <Stepper
      {...words}
      aria-label="New project"
      steps={["Boundary", "Modules", "Strings", "Layout", "Review"].map(
        (label, index) => ({
          label,
          state:
            index < finished ? "done" : index === finished ? "open" : "locked",
        }),
      )}
      current={current}
      onStepSelect={setCurrent}
    />
  );
}

/**
 * The app gives each step's state, so going back keeps the later ticks: the
 * finished steps and the next one can be chosen, and Review is locked.
 */
export const WentBack = meta.story({
  globals: atDesktop,
  render: () => <WentBackWizard />,
  play: async ({ canvas, userEvent }) => {
    const items = canvas.getAllByRole("listitem");
    const ticked = () =>
      items.map(
        (item) =>
          getComputedStyle(marker(item)).backgroundColor === rgb("color-brand"),
      );
    await expect(ticked()).toEqual([false, true, true, false, false]);
    // Open and locked differ by shape, not only on hover.
    await expect(
      items
        .slice(3)
        .map((i) => getComputedStyle(marker(i)).borderTopStyle === "dashed"),
    ).toEqual([false, true]);
    const layout = canvas.getByText("Layout");
    await expect(styleWhen(layout, ":hover", "text-decoration-line")).toBe(
      "underline",
    );
    // Tab stops at the two done steps and the open one, then leaves: the
    // current and the locked step are not stops.
    for (const name of [/^Modules\b.*done/, /^Strings\b.*done/, /Layout/]) {
      await userEvent.tab();
      await expect(canvas.getByRole("button", { name })).toHaveFocus();
    }
    await userEvent.tab();
    await expect(
      canvas.getByRole("list").contains(document.activeElement),
    ).toBe(false);
    canvas.getByRole("button", { name: /^Strings\b/ }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(items[2]).toHaveAttribute("aria-current", "step");
    await expect(ticked()).toEqual([true, true, false, false, false]);
  },
});

/** The same on a phone, where only the current step keeps its label, below the circles. */
export const WentBackOnAPhone = meta.story({
  globals: atMobile,
  render: () => <WentBackWizard />,
  play: async ({ canvas, userEvent }) => {
    const width = (label: string) =>
      canvas.getByText(label).getBoundingClientRect().width;
    const stepper = canvas.getByRole("navigation", { name: "New project" });
    await expect(width("Boundary")).toBeGreaterThan(1);
    await expect(width("Strings")).toBeLessThanOrEqual(1);
    await expect(stepper.scrollWidth).toBeLessThanOrEqual(stepper.clientWidth);
    // The label has a line of its own under all five circles, at the start,
    // and the Stepper leaves room for it.
    const underCircles = async (label: string) => {
      const l = canvas.getByText(label).getBoundingClientRect();
      const s = stepper.getBoundingClientRect();
      const circles = canvas
        .getAllByRole("listitem")
        .map((item) => marker(item).getBoundingClientRect().bottom);
      await expect(l.top).toBeCloseTo(Math.max(...circles) + token("space-2"));
      await expect(l.left).toBe(s.left);
      await expect(l.bottom).toBeLessThanOrEqual(s.bottom);
    };
    await underCircles("Boundary");
    // Jump ahead to a finished step by its tick: the label moves with it.
    await userEvent.click(canvas.getByRole("button", { name: /^Strings\b/ }));
    await expect(width("Strings")).toBeGreaterThan(1);
    await expect(width("Boundary")).toBeLessThanOrEqual(1);
    await underCircles("Strings");
  },
});

export const WithLinks = meta.story({
  args: {
    steps: [
      { label: "Boundary", href: "#boundary" },
      { label: "Modules", href: "#modules" },
      { label: "Strings" },
    ],
    current: 2,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    // Only the current step keeps its label on screen; it takes the room.
    await expect(
      canvas.getByText("Strings").getBoundingClientRect().width,
    ).toBeGreaterThan(1);
    await expect(
      canvas.getByText("Modules").getBoundingClientRect().width,
    ).toBeLessThanOrEqual(1);
    await expect(
      canvas.getByRole("navigation", { name: "New project" }).scrollWidth,
    ).toBeLessThanOrEqual(window.innerWidth);
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
