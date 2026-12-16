import { Stepper } from "@rensaar/ui";
import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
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

/** The approved Stepper card, rebuilt from the component. */
export const Card = meta.story();

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "New project" });
    const items = [...list.querySelectorAll("li")];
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
    // To come: muted.
    const upcoming = getComputedStyle(marker(items[3]));
    await expect(upcoming.color).toBe(rgb("color-text-muted"));
    await expect(upcoming.backgroundColor).toBe(rgb("color-surface-raised"));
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
      canvas.getByRole("list", { name: "New project" }).scrollWidth,
    ).toBeLessThanOrEqual(window.innerWidth);
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
