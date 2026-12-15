import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Field,
  FieldHelp,
  Inspector,
  InspectorFields,
  InspectorFooter,
  InspectorHeader,
  InspectorSection,
  NumberInput,
  Select,
} from "@rensaar/ui";
import { SquareDashed } from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoInspector, InspectorButtons, MoreMenu } from "../canvas-demo";
import { atDesktop, atMobile, atTablet } from "../viewports";

const frame =
  "w-canvas-inspector-width max-w-full overflow-hidden rounded-md border border-default";

const Several = () => (
  <Inspector className={frame}>
    <InspectorHeader
      icon={SquareDashed}
      title="3 blocks selected"
      description="Blocks A, B and C · 1,872 tables"
      actions={<MoreMenu label="More actions" items={["Zoom to them"]} />}
    />
    <InspectorSection title="Layout">
      <InspectorFields>
        <Field label="Row pitch">
          <NumberInput size="sm" defaultValue={5.8} step={0.1} unit="m" />
        </Field>
        <Field label="Tilt">
          <NumberInput size="sm" mixed unit="°" />
        </Field>
        <Field label="Module" className="col-span-full">
          <Select size="sm">
            <option>Bifacial 545 Wp</option>
            <option>Bifacial 580 Wp</option>
          </Select>
        </Field>
      </InspectorFields>
      <FieldHelp>
        Tilt differs across the selection. A value you enter applies to all
        three.
      </FieldHelp>
    </InspectorSection>
    <InspectorSection title="Totals">
      <DescriptionList size="sm">
        {[
          ["Capacity", "61.15 MWp"],
          ["Tables", "1,872"],
          ["Modules", "1,12,320"],
        ].map(([term, value]) => (
          <DescriptionItem key={term}>
            <DescriptionTerm>{term}</DescriptionTerm>
            <DescriptionDetails numeric>{value}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </InspectorSection>
    <InspectorButtons />
  </Inspector>
);

const meta = preview.meta({
  title: "Components/Inspector",
  component: Inspector,
  subcomponents: {
    InspectorHeader,
    InspectorSection,
    InspectorFields,
    InspectorFooter,
  },
  render: () => <DemoInspector className={frame} />,
});

/** The approved Inspector card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <DemoInspector className={frame} />
      <Several />
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("region", { name: "Inverter B-07" }),
    ).toBeVisible();
    // Arrows nudge by the step, Shift-arrows by ten.
    const x = canvas.getByRole("textbox", { name: "X" });
    await userEvent.click(x);
    await userEvent.keyboard("{ArrowUp}");
    await expect(x).toHaveValue("412.7");
    await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}");
    await expect(x).toHaveValue("413.7");
  },
});

/** Several things selected: differing values read "Mixed", and totals replace single values. */
export const SeveralSelected = meta.story({
  render: () => <Several />,
  play: async ({ canvas }) => {
    const tilt = canvas.getByRole("textbox", { name: "Tilt" });
    await expect(tilt).toHaveAttribute("placeholder", "Mixed");
    await expect(tilt).toHaveValue("");
    await userEvent.click(tilt);
    await userEvent.keyboard("{ArrowUp}");
    await expect(tilt).toHaveValue("");
    await userEvent.type(tilt, "18");
    await expect(tilt).toHaveValue("18");
  },
});

const commit = fn();
/** One edit, one step to undo: saved on Enter or on leaving the field. */
export const CommitOnce = meta.story({
  render: () => (
    <Inspector className={frame}>
      <InspectorHeader icon={SquareDashed} title="Block A" />
      <InspectorSection title="Layout">
        <Field label="Row pitch">
          <NumberInput
            size="sm"
            defaultValue={5.8}
            unit="m"
            onValueCommit={commit}
          />
        </Field>
      </InspectorSection>
    </Inspector>
  ),
  play: async ({ canvas }) => {
    commit.mockClear();
    const pitch = canvas.getByRole("textbox", { name: "Row pitch" });
    await userEvent.click(pitch);
    await userEvent.clear(pitch);
    await userEvent.type(pitch, "6.25");
    await expect(commit).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await expect(commit).toHaveBeenCalledOnce();
    await expect(commit).toHaveBeenCalledWith(6.25);
  },
});

/** On phones a sheet that shows its header, and opens on a tap or a drag. */
export const Sheet = meta.story({
  globals: atMobile,
  render: () => <DemoInspector sheet />,
  play: async ({ canvas }) => {
    const handle = canvas.getByRole("button", { name: "Show properties" });
    await expect(canvas.queryByRole("textbox", { name: "X" })).toBeNull();
    await userEvent.click(handle);
    await expect(canvas.getByRole("textbox", { name: "X" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Hide properties" }),
    ).toHaveAttribute("aria-expanded", "true");
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
