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

const tags: MultiSelectOption[] = [
  { value: "rooftop", label: "Rooftop" },
  { value: "phase-2", label: "Phase 2" },
  { value: "tender", label: "Tender 2026" },
];

/** What is typed can be added when it isn't in the list. */
export const Creatable = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Field label="Tags">
        <MultiSelect
          creatable
          options={tags}
          defaultValues={["rooftop", "phase-2"]}
        />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), "Tender 202");
    const create = canvas.getByRole("option", { name: "Create “Tender 202”" });
    // Enter would add it, and it looks like that.
    await expect(getComputedStyle(create).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    await expect(canvas.getByRole("combobox")).toHaveAttribute(
      "aria-activedescendant",
      create.id,
    );
  },
});

/** At the limit the label counts, and the list says what to do. */
export const Limit = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Field label="Compare layouts">
        <MultiSelect
          max={3}
          limitText={(max) =>
            `You can compare up to ${String(max)}. Remove one to choose another.`
          }
          options={["1", "2", "3", "4", "5"].map((v) => ({
            value: v,
            label: `Layout v${v}`,
          }))}
          defaultValues={["1", "3", "4"]}
        />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("3 of 3", { ignore: ".sr-only" }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Compare layouts" }),
    );
    const colour = (name: string) =>
      getComputedStyle(canvas.getByRole("option", { name })).color;
    await expect(colour("Layout v2")).toBe(rgb("color-text-disabled"));
    await expect(colour("Layout v3")).toBe(rgb("color-text"));
  },
});

const people: MultiSelectOption[] = [
  { value: "rahul", label: "Rahul Menon" },
  { value: "kavya", label: "Kavya Shetty" },
];

const Team = ({
  load,
}: {
  load: (query: string) => Promise<MultiSelectOption[]>;
}) => (
  <div className="max-w-popover-width">
    <Field label="Team members">
      <MultiSelect
        options={people}
        defaultValues={["kavya"]}
        loadOptions={load}
        placeholder="Add a person"
        errorText="Couldn't load people."
        emptyText={(query) =>
          `No one matches “${query}”. Try a name or an email.`
        }
      />
    </Field>
  </div>
);

/** While a server looks, what it found before stays. */
export const Searching = meta.story({
  render: () => <Team load={() => new Promise(() => undefined)} />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ra");
    await expect(canvas.getByText("Searching…")).toBeVisible();
    await expect(
      canvas.getByRole("option", { name: "Rahul Menon" }),
    ).toBeVisible();
  },
});

/** It failed: Enter, or a click, tries again. */
export const SearchFailed = meta.story({
  render: () => <Team load={() => Promise.reject(new Error("offline"))} />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), "ra");
    const row = await canvas.findByRole("option", {
      name: "Couldn't load people. Try again",
    });
    await userEvent.click(row);
    // The field keeps the focus and the text, so the list stays open.
    await expect(canvas.getByRole("combobox")).toHaveValue("ra");
    await expect(canvas.getByText("Searching…")).toBeVisible();
    await canvas.findByRole("option", { name: /Couldn't load people/ });
  },
});

/** The server knows no one of that name: say what to try. */
export const NoOneFound = meta.story({
  render: () => <Team load={() => Promise.resolve([])} />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), "raj");
    await expect(await canvas.findByText(/No one matches “raj”/)).toBeVisible();
  },
});

export const Dark = meta.story({
  tags: ["!test"],
  globals: { theme: "dark" },
  play: open,
});
export const Mobile = meta.story({ globals: atMobile, play: open });
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: open,
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: open,
});
