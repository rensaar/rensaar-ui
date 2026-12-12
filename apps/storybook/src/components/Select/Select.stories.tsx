import { Field, Select } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Select",
  component: Field,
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
        <option value="tn">Tamil Nadu</option>
      </Select>
    ),
  },
  argTypes: { children: { control: false } },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "State" });
    const s = getComputedStyle(select);
    await expect(s.appearance).toBe("none");
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderTopColor).toBe(rgb("color-border-control"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(px(s.paddingRight)).toBe(token("select-padding-end"));
    await expect(px(s.paddingLeft)).toBe(token("input-padding-inline"));
    const wrap = select.parentElement;
    if (!wrap) throw new Error("The select sits in its wrapper.");
    const chevron = getComputedStyle(wrap, "::after");
    await expect(px(chevron.width)).toBe(token("select-chevron-size"));
    await expect(px(chevron.right)).toBe(token("select-chevron-inset"));
    await expect(chevron.borderRightColor).toBe(rgb("color-text-muted"));
    await expect(px(chevron.borderTopWidth)).toBe(0);
    await expect(chevron.pointerEvents).toBe("none");
    await userEvent.selectOptions(select, "ka");
    await expect(select).toHaveValue("ka");
  },
});

export const WithError = meta.story({
  args: { help: undefined, error: "Choose the plant's state." },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "State" });
    await expect(select).toBeInvalid();
    await expect(getComputedStyle(select).borderTopColor).toBe(
      rgb("color-error"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox")).toBeDisabled();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const select = canvas.getByRole("combobox");
    await expect(select).toHaveFocus();
    const s = getComputedStyle(select);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.borderTopColor).toBe(rgb("color-accent"));
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
    await expect(
      hasCoarseRule("pointer-coarse:text-input-text-touch", "font-size"),
    ).toBe(true);
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
