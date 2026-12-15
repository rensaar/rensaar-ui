import { Radio, RadioGroup } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, takesClicks, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Radio group",
  component: RadioGroup,
  args: {
    label: "Module orientation",
    defaultValue: "portrait",
    onValueChange: fn(),
    children: (
      <>
        <Radio value="portrait" description="Two modules high, 2P table">
          Portrait
        </Radio>
        <Radio value="landscape" description="Four modules high, 4L table">
          Landscape
        </Radio>
      </>
    ),
  },
  argTypes: { children: { control: false } },
});

const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

/** The radios of the approved Checkbox card, with the label a group needs. */
export const Card = meta.story({ tags: ["!test"] });

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(
      canvas.getByRole("radiogroup", { name: "Module orientation" }),
    ).toBeVisible();
    const portrait = canvas.getByRole("radio", { name: /Portrait/ });
    await expect(takesClicks(portrait, portrait)).toBe(true);
    await expect(portrait).toBeChecked();
    const p = getComputedStyle(portrait);
    await expect(p.backgroundColor).toBe(rgb("color-brand"));
    await expect(px(p.width)).toBe(token("choice-size"));
    await expect(px(p.borderTopLeftRadius)).toBeGreaterThanOrEqual(
      token("choice-size") / 2,
    );
    const dot = portrait.parentElement?.querySelector("svg");
    if (!dot) throw new Error("no dot");
    await expect(getComputedStyle(dot).opacity).toBe("1");
    await expect(getComputedStyle(dot).color).toBe(rgb("color-text-on-brand"));
    const landscape = canvas.getByRole("radio", { name: /Landscape/ });
    const l = getComputedStyle(landscape);
    await expect(l.borderTopColor).toBe(rgb("color-border-control"));
    await userEvent.click(canvas.getByText("Landscape"));
    await expect(landscape).toBeChecked();
    await expect(portrait).not.toBeChecked();
    await settled(landscape);
    await expect(l.backgroundColor).toBe(rgb("color-brand"));
    await expect(args.onValueChange).toHaveBeenCalledWith("landscape");
  },
});

const pages = (
  <>
    <Radio value="all">Every page</Radio>
    <Radio value="new">Only new pages</Radio>
    <Radio value="ask">Ask each time</Radio>
  </>
);

/**
 * Nothing chosen yet. Browsers call the radios of such a group
 * "indeterminate", which must not make them look chosen.
 */
export const NothingChosen = meta.story({
  args: { defaultValue: undefined },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio.matches(":indeterminate")).toBe(true);
      const s = getComputedStyle(radio);
      await expect(s.backgroundColor).toBe(rgb("color-surface"));
      await expect(s.borderTopColor).toBe(rgb("color-border-control"));
    }
  },
});

export const OneLine = meta.story({
  args: { label: "Apply to", defaultValue: "all", children: pages },
});

export const Horizontal = meta.story({
  args: {
    label: "Apply to",
    defaultValue: "all",
    orientation: "horizontal",
    children: pages,
  },
});

export const WithHelp = meta.story({
  args: { help: "You can change this for each table later." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup")).toHaveAccessibleDescription(
      "You can change this for each table later.",
    );
  },
});

export const WithError = meta.story({
  args: { defaultValue: undefined, error: "Choose an orientation." },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAccessibleDescription("Choose an orientation.");
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const r of canvas.getAllByRole("radio"))
      await expect(r).toBeDisabled();
  },
});

export const OneDisabled = meta.story({
  args: {
    label: "Export as",
    defaultValue: "dxf",
    children: (
      <>
        <Radio value="dxf">DXF</Radio>
        <Radio value="pvsyst" disabled>
          PVsyst (coming soon)
        </Radio>
      </>
    ),
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const portrait = canvas.getByRole("radio", { name: /Portrait/ });
    await expect(portrait).toHaveFocus();
    await settled(portrait);
    const s = getComputedStyle(portrait);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("radio", { name: /Landscape/ }),
    ).toBeChecked();
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(hasCoarseRule("pointer-coarse:py-3", "padding-block")).toBe(
      true,
    );
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
