import { Field, MultiSelect, type MultiSelectOption } from "@rensaar/ui";
import { expect, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, settled, token } from "../checks";
import { withTouch } from "../pointer";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const regions: MultiSelectOption[] = [
  { value: "ka", label: "Karnataka", meta: 42 },
  { value: "rj", label: "Rajasthan", meta: 31 },
  { value: "gj", label: "Gujarat", meta: 18 },
  { value: "tn", label: "Tamil Nadu", meta: 12 },
  { value: "ap", label: "Andhra Pradesh", meta: 9 },
  { value: "mp", label: "Madhya Pradesh", meta: 7 },
];

const meta = preview.meta({
  title: "Components/Forms/Multi-select",
  component: MultiSelect,
  args: {
    options: regions,
    defaultValues: ["ka", "rj", "gj"],
    allLabel: "All regions",
    placeholder: "Add a region",
    searchLabel: "Find a region",
  },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Regions">
        <MultiSelect {...args} />
      </Field>
    </div>
  ),
});

const open = async ({
  canvas,
}: {
  canvas: { getByRole: (role: string) => HTMLElement };
}) => {
  await userEvent.click(canvas.getByRole("combobox"));
};

/** The mouse half of the approved card. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Regions" });
    await userEvent.click(input);
    const list = canvas.getByRole("listbox", { name: "Regions" });
    await expect(
      within(list).getByRole("option", { name: "All regions 3 of 6" }),
    ).toBeVisible();
    const tag = canvas.getByRole("button", {
      name: "Remove Gujarat",
    }).parentElement;
    if (!tag) throw new Error("no tag");
    const s = getComputedStyle(tag);
    await expect(s.backgroundColor).toBe(rgb("color-bg-muted"));
    await expect(px(s.height)).toBe(token("tag-height"));
    await userEvent.hover(
      within(list).getByRole("option", { name: "Tamil Nadu 12" }),
    );
  },
});

/** Choosing keeps the list open, on the same option. */
export const Choosing = meta.story({
  args: { defaultValues: ["ka"] },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox");
    await userEvent.click(input);
    await userEvent.click(canvas.getByRole("option", { name: "Gujarat 18" }));
    await expect(input).toHaveAttribute("aria-expanded", "true");
    const remove = canvas.getByRole("button", { name: "Remove Gujarat" });
    // Drawn small, with a larger area to click.
    const area = getComputedStyle(remove, "::before");
    await expect(px(area.width)).toBeGreaterThanOrEqual(
      token("target-compact"),
    );
    await userEvent.click(remove);
    await expect(
      canvas.queryByRole("button", { name: "Remove Gujarat" }),
    ).toBeNull();
    // From the keyboard: Space on an option, Backspace for the last one.
    await userEvent.type(input, "tamil n");
    await userEvent.keyboard("{ArrowDown} ");
    await expect(
      canvas.getByRole("button", { name: "Remove Tamil Nadu" }),
    ).toBeVisible();
    await userEvent.clear(input);
    await userEvent.keyboard("{Backspace}{Backspace}");
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/** Past two lines, the tags that don't fit become a count. */
export const ManyTags = meta.story({
  args: { defaultValues: regions.map((r) => r.value) },
  play: async ({ canvas }) => {
    const more = await canvas.findByText(/^\+\d more$/);
    await expect(more).toBeVisible();
    const box = more.parentElement;
    if (!box) throw new Error("no box");
    await expect(box.clientHeight).toBeLessThan(token("tag-height") * 3);
  },
});

export const Empty = meta.story({ args: { defaultValues: [] } });

export const NoMatches = meta.story({
  args: { emptyText: "No region matches. Check the spelling." },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), "xyz");
    await expect(canvas.getByText(/No region matches/)).toBeVisible();
  },
});

export const WithError = meta.story({
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Regions" error="Choose at least one region.">
        <MultiSelect {...args} defaultValues={[]} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox")).toBeInvalid();
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox")).toBeDisabled();
    for (const b of canvas.getAllByRole("button"))
      await expect(b).toBeDisabled();
  },
});

/** One line that opens a short list of checkboxes, for a toolbar or a filter. */
export const Summary = meta.story({
  args: {
    display: "summary",
    size: "sm",
    "aria-label": "Regions",
    countLabel: (count) => `${String(count)} regions`,
  },
  render: (args) => (
    <div className="max-w-popover-width">
      <MultiSelect {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("combobox", { name: "Regions" });
    await expect(px(getComputedStyle(button).height)).toBe(token("control-sm"));
    await userEvent.click(button);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      page.getByRole("checkbox", { name: "Tamil Nadu 12" }),
    );
    await expect(button).toHaveTextContent("4 regions");
  },
});

/** With a finger: how many, then a sheet. */
export const Touch = meta.story({
  globals: atMobile,
  beforeEach: withTouch,
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("combobox", { name: "Regions" });
    await expect(button).toHaveTextContent("3 selected");
    await userEvent.click(button);
    await settled();
    const sheet = within(canvasElement.ownerDocument.body).getByRole("dialog", {
      name: "Regions",
    });
    await expect(
      within(sheet).getByRole("button", { name: "Done · 3 selected" }),
    ).toBeVisible();
    const [row] = within(sheet).getAllByRole("checkbox");
    const label = row?.closest("label");
    if (!label) throw new Error("no row");
    await expect(label.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      token("target-touch"),
    );
    await expect(hasCoarseRule("pointer-coarse:h-control-lg", "height")).toBe(
      true,
    );
  },
});

/** Each chosen value is sent under its `name`. */
export const InAForm = meta.story({
  render: (args) => (
    <form aria-label="Report" className="max-w-popover-width">
      <Field label="Regions">
        <MultiSelect {...args} name="region" />
      </Field>
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>("form");
    await expect(new FormData(form).getAll("region")).toEqual([
      "ka",
      "rj",
      "gj",
    ]);
  },
});

export const Dark = meta.story({ globals: { theme: "dark" }, play: open });
export const Mobile = meta.story({ globals: atMobile, play: open });
export const Tablet = meta.story({ globals: atTablet, play: open });
export const Desktop = meta.story({ globals: atDesktop, play: open });
