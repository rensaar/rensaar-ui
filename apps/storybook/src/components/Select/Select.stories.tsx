import { Field, Select } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Select",
  component: Field,
  args: {
    label: "Module type",
    children: (
      <Select name="module" defaultValue="bif545">
        <option value="bif545">Bifacial 545 Wp</option>
        <option value="perc540">Mono PERC 540 Wp</option>
      </Select>
    ),
  },
  argTypes: { children: { control: false } },
});

const Fields = () => (
  <div className="flex max-w-popover-width flex-col gap-4">
    <Field label="Module type">
      <Select defaultValue="bif545">
        <option value="bif545">Bifacial 545 Wp</option>
        <option value="perc540">Mono PERC 540 Wp</option>
      </Select>
    </Field>
    <Field label="Tracker">
      <Select defaultValue="single">
        <option value="single">Single-axis tracker</option>
        <option value="fixed">Fixed tilt</option>
      </Select>
    </Field>
    <Field label="Region" disabled>
      <Select defaultValue="ka">
        <option value="ka">Karnataka</option>
      </Select>
    </Field>
  </div>
);

/** The selects of the approved Select card. Its searchable list is a Combobox. */
export const Card = meta.story({ render: Fields });

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Module type" });
    const s = getComputedStyle(select);
    await expect(s.appearance).toBe("none");
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderTopColor).toBe(rgb("color-border-field"));
    await expect(px(s.height)).toBe(token("control-md"));
    await expect(px(s.paddingRight)).toBe(token("space-8"));
    const arrows = select.parentElement?.querySelector("svg");
    if (!arrows) throw new Error("no arrows");
    await expect(getComputedStyle(arrows).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(arrows).pointerEvents).toBe("none");
    await userEvent.selectOptions(select, "perc540");
    await expect(select).toHaveValue("perc540");
  },
});

export const NothingChosen = meta.story({
  args: {
    label: "State",
    help: "Where the plant is.",
    children: (
      <Select name="state" defaultValue="">
        <option value="" disabled>
          Choose a state
        </option>
        <option value="gj">Gujarat</option>
        <option value="ka">Karnataka</option>
        <option value="rj">Rajasthan</option>
      </Select>
    ),
  },
});

export const Small = meta.story({
  args: {
    label: "Rows per page",
    children: (
      <Select size="sm" defaultValue="25">
        <option>10</option>
        <option>25</option>
        <option>50</option>
      </Select>
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      px(getComputedStyle(canvas.getByRole("combobox")).height),
    ).toBe(token("control-sm"));
  },
});

export const WithError = meta.story({
  args: { error: "Choose a module the inverter supports." },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Module type" });
    await expect(select).toBeInvalid();
    await expect(select).toHaveAccessibleDescription(
      "Choose a module the inverter supports.",
    );
    await expect(getComputedStyle(select).borderTopColor).toBe(
      rgb("color-danger"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox");
    await expect(select).toBeDisabled();
    const s = getComputedStyle(select);
    await expect(s.backgroundColor).toBe(rgb("color-bg-subtle"));
    await expect(s.color).toBe(rgb("color-text-disabled"));
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const select = canvas.getByRole("combobox");
    await expect(select).toHaveFocus();
    await Promise.all(select.getAnimations().map((a) => a.finished));
    await expect(getComputedStyle(select).borderTopColor).toBe(
      rgb("color-focus-ring"),
    );
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(hasCoarseRule("pointer-coarse:h-control-lg", "height")).toBe(
      true,
    );
    await expect(
      hasCoarseRule("pointer-coarse:text-input-text-touch", "font-size"),
    ).toBe(true);
  },
});

export const Mobile = meta.story({
  tags: ["!test"],
  render: Fields,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Fields,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Fields,
  globals: atDesktop,
});
