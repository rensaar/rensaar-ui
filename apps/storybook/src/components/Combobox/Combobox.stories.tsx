import {
  Combobox,
  type ComboboxOption,
  Field,
  MultiCombobox,
} from "@rensaar/ui";
import { expect, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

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
  { value: "bif580", label: "Bifacial 580 W" },
  { value: "mono545", label: "Mono 545 W" },
  { value: "topcon600", label: "TOPCon 600 W" },
  { value: "hjt700", label: "HJT 700 W" },
];

const meta = preview.meta({
  title: "Components/Forms/Combobox",
  component: Combobox,
  args: { options: inverters },
  render: (args) => (
    <div className="max-w-sm pb-8">
      <Field label="Inverter model" help="Type to filter the list.">
        <Combobox {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Inverter model" });
    const s = getComputedStyle(input);
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderTopColor).toBe(rgb("color-border-control"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await userEvent.click(input);
    const list = canvas.getByRole("listbox", { name: "Inverter model" });
    const sheet = list.parentElement;
    if (!sheet) throw new Error("no sheet");
    const l = getComputedStyle(sheet);
    await expect(l.backgroundColor).toBe(rgb("color-bg"));
    await expect(l.borderTopColor).toBe(rgb("color-divider"));
    await expect(l.boxShadow).not.toBe("none");
    await expect(px(l.borderTopLeftRadius)).toBe(0);
    await expect(sheet.getBoundingClientRect().height).toBeLessThanOrEqual(
      token("combobox-max-height") + 2,
    );
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
    // Filter, move and choose with the keyboard.
    await userEvent.type(input, "sg3");
    await expect(within(list).getAllByRole("option")).toHaveLength(4);
    await userEvent.keyboard("{ArrowDown}");
    const first = within(list).getAllByRole("option")[0];
    if (!first) throw new Error("no option");
    await expect(getComputedStyle(first).backgroundColor).toBe(
      rgb("color-accent-100"),
    );
    await expect(getComputedStyle(first).color).toBe(rgb("color-accent-700"));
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
    await expect(getComputedStyle(check).color).toBe(rgb("color-accent"));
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

export const Invalid = meta.story({
  render: (args) => (
    <div className="max-w-sm pb-8">
      <Field label="Inverter model" error="Choose an inverter for block E-04.">
        <Combobox {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox");
    await expect(input).toBeInvalid();
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-error"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true, defaultValue: "pvs800" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox")).toBeDisabled();
  },
});

export const Multiple = meta.story({
  render: () => (
    <div className="max-w-sm pb-8">
      <Field label="Module types" help="Choose every module the site may use.">
        <MultiCombobox options={modules} defaultValues={["bif580"]} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Module types" });
    await userEvent.click(input);
    const list = canvas.getByRole("listbox", { name: "Module types" });
    await expect(list).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.click(canvas.getByRole("option", { name: "TOPCon 600 W" }));
    // The list stays open; each choice is a removable neutral tag.
    await expect(input).toHaveAttribute("aria-expanded", "true");
    const remove = canvas.getByRole("button", { name: "Remove TOPCon 600 W" });
    const chip = remove.parentElement;
    if (!chip) throw new Error("no chip");
    await expect(getComputedStyle(chip).backgroundColor).toBe(
      rgb("color-neutral-100"),
    );
    await expect(px(getComputedStyle(chip).borderTopLeftRadius)).toBe(0);
    await userEvent.click(remove);
    await expect(
      canvas.queryByRole("button", { name: "Remove TOPCon 600 W" }),
    ).toBeNull();
  },
});

/**
 * In a plain `<form>` (a Server Action, `FormData`, a post without
 * JavaScript), give the combobox a `name`: the form sends the chosen
 * option's `value`, not its label. A `MultiCombobox` sends one entry per value.
 */
export const InAForm = meta.story({
  render: () => (
    <form aria-label="Site" className="grid max-w-sm gap-4 pb-8">
      <Field label="Inverter">
        <Combobox name="inverter" options={inverters} defaultValue="pvs800" />
      </Field>
      <Field label="Module types">
        <MultiCombobox
          name="modules"
          options={modules}
          defaultValues={["bif580", "topcon600"]}
        />
      </Field>
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>("form", { name: "Site" });
    const data = new FormData(form);
    await expect(data.get("inverter")).toBe("pvs800");
    await expect(data.getAll("modules")).toEqual(["bif580", "topcon600"]);
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
