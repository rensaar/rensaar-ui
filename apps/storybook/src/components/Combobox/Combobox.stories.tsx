import {
  Combobox,
  type ComboboxOption,
  Field,
  MultiCombobox,
} from "@rensaar/ui";
import { MapPin } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const places: ComboboxOption[] = [
  { value: "karnataka", label: "Karnataka", icon: MapPin },
  { value: "karnaprayag", label: "Karnaprayag", icon: MapPin },
  { value: "karur", label: "Karur, Tamil Nadu", icon: MapPin },
  { value: "bhadla", label: "Bhadla, Rajasthan", icon: MapPin },
  { value: "kurnool", label: "Kurnool, Andhra Pradesh", icon: MapPin },
];

const inverters: ComboboxOption[] = [
  { value: "sg3125", label: "SG3125HV-MV" },
  { value: "sg3300", label: "SG3300UD-MV" },
  { value: "sg3400", label: "SG3400HV-MV" },
  { value: "sg3600", label: "SG3600UD-MV (discontinued)", disabled: true },
  { value: "pvs800", label: "PVS800-57" },
  { value: "pvs980", label: "PVS980-58" },
  { value: "sun2000", label: "SUN2000-330KTL" },
  { value: "hems", label: "HEMK 3.6 MW" },
  { value: "fs3430", label: "FS3430K" },
  { value: "cpsc", label: "CPS SCH275KTL" },
];

const modules: ComboboxOption[] = [
  { value: "bif545", label: "Bifacial 545 Wp" },
  { value: "perc540", label: "Mono PERC 540 Wp" },
  { value: "topcon600", label: "TOPCon 600 Wp" },
  { value: "hjt700", label: "HJT 700 Wp" },
];

const meta = preview.meta({
  title: "Components/Forms/Combobox",
  component: Combobox,
  args: { options: inverters },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Inverter" help="Type to filter the list.">
        <Combobox {...args} />
      </Field>
    </div>
  ),
});

const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

/** The searchable list of the approved Select card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Combobox
        aria-label="Region"
        options={places}
        defaultValue="karnaprayag"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Region" });
    await userEvent.clear(input);
    await userEvent.type(input, "kar");
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getAllByRole("option")).toHaveLength(3);
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Inverter" });
    const s = getComputedStyle(input);
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderTopColor).toBe(rgb("color-border-field"));
    await expect(px(s.height)).toBe(token("control-md"));
    await userEvent.click(input);
    const list = canvas.getByRole("listbox", { name: "Inverter" });
    const sheet = list.parentElement;
    if (!sheet) throw new Error("no sheet");
    const l = getComputedStyle(sheet);
    await expect(l.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(l.boxShadow).not.toBe("none");
    await expect(px(l.borderTopLeftRadius)).toBe(token("space-2"));
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(
      token("listbox-max-height"),
    );
    // Filter, move and choose with the keyboard.
    await userEvent.type(input, "sg3");
    const options = within(list).getAllByRole("option");
    await expect(options).toHaveLength(4);
    await userEvent.keyboard("{ArrowDown}");
    const [first] = options;
    if (!first) throw new Error("no option");
    await expect(getComputedStyle(first).backgroundColor).toBe(
      rgb("color-state-hover"),
    );
    await expect(px(getComputedStyle(first).height)).toBe(
      token("option-height"),
    );
    const match = first.querySelector("mark");
    if (!match) throw new Error("no match");
    await expect(match).toHaveTextContent("SG3");
    await expect(getComputedStyle(match).color).toBe(rgb("color-brand-text"));
    await userEvent.keyboard("{Enter}");
    await expect(input).toHaveValue("SG3125HV-MV");
    await expect(input).toHaveAttribute("aria-expanded", "false");
  },
});

export const Chosen = meta.story({
  args: { defaultValue: "sg3300" },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox"));
    const chosen = canvas.getByRole("option", { name: "SG3300UD-MV" });
    await expect(chosen).toHaveAttribute("aria-selected", "true");
    const check = chosen.querySelector("svg");
    if (!check) throw new Error("no check");
    await expect(getComputedStyle(check).color).toBe(rgb("color-brand-text"));
  },
});

export const Closes = meta.story({
  name: "Escape closes",
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox");
    await userEvent.click(input);
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(input).toHaveFocus();
  },
});

/** Emptied and left, it has no choice; other text gives way to the choice. */
export const Cleared = meta.story({
  args: { defaultValue: "sg3300" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox");
    await userEvent.clear(input);
    await userEvent.type(input, "not an inverter");
    await userEvent.tab();
    await expect(input).toHaveValue("SG3300UD-MV");
    await userEvent.clear(input);
    await userEvent.tab();
    await expect(input).toHaveValue("");
  },
});

export const NoMatches = meta.story({
  args: { emptyText: "No inverter matches. Check the model number." },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox"), "topcon");
    const empty = canvas.getByText(/No inverter matches/);
    await expect(getComputedStyle(empty).color).toBe(rgb("color-text-muted"));
  },
});

export const WithError = meta.story({
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Inverter" error="Choose an inverter for block E-04.">
        <Combobox {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox");
    await expect(input).toBeInvalid();
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-danger"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true, defaultValue: "pvs800" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox");
    await expect(input).toBeDisabled();
    await expect(getComputedStyle(input).color).toBe(
      rgb("color-text-disabled"),
    );
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    const input = canvas.getByRole("combobox");
    await expect(input).toHaveFocus();
    await settled(input);
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-focus-ring"),
    );
  },
});

export const Multiple = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Field label="Module types" help="Choose every module the site may use.">
        <MultiCombobox options={modules} defaultValues={["bif545"]} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Module types" });
    await userEvent.click(input);
    const list = canvas.getByRole("listbox", { name: "Module types" });
    await expect(list).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.click(
      canvas.getByRole("option", { name: "TOPCon 600 Wp" }),
    );
    // The list stays open; each choice is a badge with a remove button.
    await expect(input).toHaveAttribute("aria-expanded", "true");
    const remove = canvas.getByRole("button", { name: "Remove TOPCon 600 Wp" });
    const chip = remove.parentElement;
    if (!chip) throw new Error("no chip");
    await expect(getComputedStyle(chip).backgroundColor).toBe(
      rgb("color-bg-muted"),
    );
    // Drawn small, but 24px to click.
    const area = getComputedStyle(remove, "::before");
    await expect(px(area.width)).toBeGreaterThanOrEqual(token("target-min"));
    await expect(px(area.height)).toBeGreaterThanOrEqual(token("target-min"));
    await userEvent.click(remove);
    await expect(
      canvas.queryByRole("button", { name: "Remove TOPCon 600 Wp" }),
    ).toBeNull();
    // On a touch screen a count takes the place of the badges.
    await expect(hasCoarseRule("pointer-coarse:hidden", "display")).toBe(true);
    await expect(hasCoarseRule("pointer-coarse:inline", "display")).toBe(true);
  },
});

export const MultipleDisabled = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Field label="Module types" disabled>
        <MultiCombobox
          options={modules}
          defaultValues={["bif545", "topcon600"]}
        />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox")).toBeDisabled();
    for (const b of canvas.getAllByRole("button"))
      await expect(b).toBeDisabled();
  },
});

/**
 * In a plain `<form>`, give the combobox a `name`: the form sends the chosen
 * option's `value`, not its label. A `MultiCombobox` sends one entry per value.
 */
export const InAForm = meta.story({
  render: () => (
    <form aria-label="Site" className="grid max-w-popover-width gap-5">
      <Field label="Inverter">
        <Combobox name="inverter" options={inverters} defaultValue="pvs800" />
      </Field>
      <Field label="Module types">
        <MultiCombobox
          name="modules"
          options={modules}
          defaultValues={["bif545", "topcon600"]}
        />
      </Field>
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>("form", { name: "Site" });
    const data = new FormData(form);
    await expect(data.get("inverter")).toBe("pvs800");
    await expect(data.getAll("modules")).toEqual(["bif545", "topcon600"]);
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
    await expect(hasCoarseRule("pointer-coarse:h-control-lg", "height")).toBe(
      true,
    );
  },
});

const open = async ({
  canvas,
}: {
  canvas: { getByRole: (role: string) => HTMLElement };
}) => {
  await userEvent.click(canvas.getByRole("combobox"));
};
export const Mobile = meta.story({ globals: atMobile, play: open });
export const Tablet = meta.story({ globals: atTablet, play: open });
export const Desktop = meta.story({ globals: atDesktop, play: open });
