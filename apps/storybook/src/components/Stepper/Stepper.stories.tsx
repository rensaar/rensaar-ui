import { Stepper } from "@rensaar/ui";
import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const steps = [
  { label: "Boundary" },
  { label: "Parameters", hint: "Table and inverter" },
  { label: "Layout" },
  { label: "Report", hint: "Optional" },
];

const meta = preview.meta({
  title: "Components/Navigation/Stepper",
  component: Stepper,
  args: { "aria-label": "New project", steps, current: 2 },
});

const marker = (item: Element | undefined): HTMLElement => {
  const m = item?.querySelector<HTMLElement>(".size-step-marker-size");
  if (!m) throw new Error("no marker");
  return m;
};

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "New project" });
    const items = [...list.querySelectorAll("li")];
    await expect(items[2]).toHaveAttribute("aria-current", "step");
    // Current: a filled accent square with its number in bg.
    const current = getComputedStyle(marker(items[2]));
    await expect(current.backgroundColor).toBe(rgb("color-accent"));
    await expect(current.color).toBe(rgb("color-bg"));
    await expect(px(current.width)).toBe(token("step-marker-size"));
    await expect(px(current.borderTopLeftRadius)).toBe(0);
    // Done: an accent edge and tick on the ground, an accent line onwards.
    const done = getComputedStyle(marker(items[0]));
    await expect(done.borderTopColor).toBe(rgb("color-accent"));
    await expect(done.color).toBe(rgb("color-accent"));
    await expect(canvas.getByText("Boundary")).toHaveTextContent(
      "Boundary, done",
    );
    const line = items[0]?.querySelector(".h-px");
    if (!line) throw new Error("no line");
    await expect(getComputedStyle(line).backgroundColor).toBe(
      rgb("color-accent"),
    );
    // To come: muted inside a control edge, joined by a divider hairline.
    const next = getComputedStyle(marker(items[3]));
    await expect(next.borderTopColor).toBe(rgb("color-border-control"));
    await expect(next.color).toBe(rgb("color-text-muted"));
    await expect(
      getComputedStyle(canvas.getByText("Report", { exact: false })).color,
    ).toBe(rgb("color-text-muted"));
    // Every label shows from 600px up.
    await expect(
      canvas.getByText("Parameters", { exact: false }),
    ).toBeVisible();
    const label = getComputedStyle(canvas.getByText("Layout"));
    await expect(px(label.fontSize)).toBe(14);
    // label-step: 1.3 leading, so a wrapped name stays by its marker.
    await expect(px(label.lineHeight)).toBeCloseTo(14 * 1.3, 1);
    await expect(label.color).toBe(rgb("color-text"));
  },
});

export const FirstStep = meta.story({ args: { current: 0 } });
export const LastStep = meta.story({ args: { current: 3 } });

export const Tablet = meta.story({ globals: atTablet });

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    // Only the current step keeps its label on screen; it takes the room.
    const current = canvas.getByText("Layout");
    await expect(current.getBoundingClientRect().width).toBeGreaterThan(1);
    const other = canvas.getByText("Parameters", { exact: false });
    await expect(other.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await expect(
      canvas.getByRole("list", { name: "New project" }).scrollWidth,
    ).toBeLessThanOrEqual(window.innerWidth);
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
    const back = canvas.getByRole("button", { name: /^Parameters\b.*done/ });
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
      { label: "Parameters", href: "#parameters" },
      { label: "Layout" },
    ],
    current: 2,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
  },
});
