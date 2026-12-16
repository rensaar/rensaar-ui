import {
  Checkbox,
  CheckboxGroup,
  Radio,
  RadioGroup,
  Segment,
  SegmentedControl,
} from "@rensaar/ui";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, takesClicks, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Checkbox",
  component: Checkbox,
  args: { children: "Include cable routing", onCheckedChange: fn() },
});

const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));
const glyphs = (input: HTMLElement) => [
  ...(input.parentElement?.querySelectorAll("svg") ?? []),
];

const Options = () => (
  <div className="flex flex-col items-start gap-3">
    <Checkbox defaultChecked>Include cable routing</Checkbox>
    <Checkbox>Include earthing layout</Checkbox>
    <Checkbox indeterminate>Select all inverters</Checkbox>
    <Checkbox disabled>Export to PVsyst (coming soon)</Checkbox>
  </div>
);

/** The approved Checkbox card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <div className="grid grid-cols-2 gap-x-10 gap-y-4">
      <Options />
      <RadioGroup label="Module orientation" defaultValue="portrait">
        <Radio value="portrait" description="Two modules high, 2P table">
          Portrait
        </Radio>
        <Radio value="landscape" description="Four modules high, 4L table">
          Landscape
        </Radio>
      </RadioGroup>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("checkbox", {
      name: "Include cable routing",
    });
    const s = getComputedStyle(input);
    await expect(px(s.width)).toBe(token("choice-size"));
    await expect(px(s.height)).toBe(token("choice-size"));
    await expect(px(s.borderTopLeftRadius)).toBe(token("space-1"));
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderTopColor).toBe(rgb("color-border-control"));
    await expect(takesClicks(input, input)).toBe(true);
    await userEvent.click(canvas.getByText("Include cable routing"));
    await expect(input).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
    await settled(input);
    await expect(s.backgroundColor).toBe(rgb("color-brand"));
  },
});

export const Checked = meta.story({
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("checkbox");
    await expect(getComputedStyle(input).backgroundColor).toBe(
      rgb("color-brand"),
    );
    const [check, dash] = glyphs(input);
    if (!check || !dash) throw new Error("no glyphs");
    await expect(getComputedStyle(check).opacity).toBe("1");
    await expect(getComputedStyle(check).color).toBe(
      rgb("color-text-on-brand"),
    );
    await expect(getComputedStyle(dash).opacity).toBe("0");
  },
});

export const Indeterminate = meta.story({
  args: { indeterminate: true, children: "Select all inverters" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole<HTMLInputElement>("checkbox");
    await expect(input.indeterminate).toBe(true);
    const [check, dash] = glyphs(input);
    if (!check || !dash) throw new Error("no glyphs");
    await Promise.all([settled(input), settled(dash)]);
    await expect(getComputedStyle(input).backgroundColor).toBe(
      rgb("color-brand"),
    );
    await expect(getComputedStyle(dash).opacity).toBe("1");
    await expect(getComputedStyle(check).display).toBe("none");
  },
});

export const WithDescription = meta.story({
  args: {
    children: "Include cable routing",
    description: "Adds string and DC cable lengths to the BOQ",
  },
  play: async ({ canvas }) => {
    const line = canvas.getByText(/Adds string/);
    await expect(getComputedStyle(line).color).toBe(rgb("color-text-muted"));
  },
});

/** "Select all" over a list: mixed while only some are ticked. */
export const SelectAll = meta.story({
  render: function SelectAll() {
    const pages = ["Site plan", "Single-line diagram", "Bill of quantities"];
    const [picked, setPicked] = useState<string[]>([pages[0] ?? ""]);
    const all = picked.length === pages.length;
    return (
      <div className="flex flex-col items-start gap-3">
        <Checkbox
          checked={all}
          indeterminate={picked.length > 0 && !all}
          onCheckedChange={(on) => {
            setPicked(on ? pages : []);
          }}
        >
          All pages
        </Checkbox>
        <div className="flex flex-col items-start gap-3 pl-6">
          {pages.map((p) => (
            <Checkbox
              key={p}
              checked={picked.includes(p)}
              onCheckedChange={(on) => {
                setPicked((now) =>
                  on ? [...now, p] : now.filter((x) => x !== p),
                );
              }}
            >
              {p}
            </Checkbox>
          ))}
        </div>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole<HTMLInputElement>("checkbox", {
      name: "All pages",
    });
    await expect(all.indeterminate).toBe(true);
    await userEvent.click(canvas.getByText("All pages"));
    await expect(all).toBeChecked();
    await expect(all.indeterminate).toBe(false);
    for (const c of canvas.getAllByRole("checkbox"))
      await expect(c).toBeChecked();
  },
});

export const Invalid = meta.story({
  args: { "aria-invalid": true, children: "I accept the terms" },
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole("checkbox")).borderTopColor,
    ).toBe(rgb("color-danger"));
  },
});

/** Boxes that answer one question, with one label, help and error. */
export const Group = meta.story({
  render: () => (
    <CheckboxGroup label="Export formats" help="One file for each format.">
      <Checkbox defaultChecked>DXF</Checkbox>
      <Checkbox>PDF</Checkbox>
      <Checkbox>KMZ</Checkbox>
    </CheckboxGroup>
  ),
});

/** The approved GroupError card: the group carries the error, not each option. */
export const GroupError = meta.story({
  render: () => (
    <div className="grid gap-6 tablet:grid-cols-3">
      <CheckboxGroup label="Export formats" error="Choose at least one format.">
        <Checkbox>DXF</Checkbox>
        <Checkbox>PDF</Checkbox>
        <Checkbox>KMZ</Checkbox>
      </CheckboxGroup>
      <RadioGroup label="Inverter type" error="Choose an inverter type.">
        <Radio value="central">Central</Radio>
        <Radio value="string">String</Radio>
      </RadioGroup>
      <SegmentedControl label="Mounting" error="Choose a mounting.">
        <Segment value="fixed">Fixed tilt</Segment>
        <Segment value="tracker">Tracker</Segment>
      </SegmentedControl>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Export formats" }),
    ).toHaveAccessibleDescription("Choose at least one format.");
    for (const name of ["DXF", "Central"]) {
      const box = canvas.getByLabelText(name);
      await expect(getComputedStyle(box).borderTopColor).toBe(
        rgb("color-danger"),
      );
      await expect(getComputedStyle(box).backgroundColor).toBe(
        rgb("color-surface"),
      );
    }
    const track = canvas.getByRole("radiogroup", { name: "Mounting" });
    await expect(getComputedStyle(track).boxShadow).toContain(
      rgb("color-danger"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true, children: "Export to PVsyst (coming soon)" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("checkbox");
    await expect(input).toBeDisabled();
    await expect(getComputedStyle(canvas.getByText(/PVsyst/)).cursor).toBe(
      "not-allowed",
    );
    await expect(getComputedStyle(input).backgroundColor).toBe(
      rgb("color-bg-muted"),
    );
  },
});

export const DisabledChecked = meta.story({
  args: { disabled: true, defaultChecked: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("checkbox");
    await expect(input).toBeDisabled();
    const [check] = glyphs(input);
    if (!check) throw new Error("no check");
    await expect(getComputedStyle(check).color).toBe(
      rgb("color-text-disabled"),
    );
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const input = canvas.getByRole("checkbox");
    await expect(input).toHaveFocus();
    await settled(input);
    const s = getComputedStyle(input);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
    await userEvent.keyboard(" ");
    await expect(input).toBeChecked();
  },
});

export const Touch = meta.story({
  play: async () => {
    // 12px above and below a 20px line make the row 44px tall.
    await expect(hasCoarseRule("pointer-coarse:py-3", "padding-block")).toBe(
      true,
    );
  },
});

export const Mobile = meta.story({ render: Options, globals: atMobile });
export const Tablet = meta.story({
  tags: ["!test"],
  render: Options,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Options,
  globals: atDesktop,
});
