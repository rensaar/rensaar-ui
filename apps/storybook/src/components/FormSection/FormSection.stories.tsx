import {
  Button,
  Field,
  FormRow,
  FormSection,
  Input,
  InputAddon,
  InputGroup,
  Segment,
  SegmentedControl,
  Select,
} from "@rensaar/ui";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile } from "../viewports";

const Site = () => (
  <>
    <FormRow>
      <Field label="Project name">
        <Input defaultValue="Pavagada Phase 2" />
      </Field>
      <Field label="State">
        <Select defaultValue="ka">
          <option value="ka">Karnataka</option>
        </Select>
      </Field>
    </FormRow>
    <FormRow>
      <Field
        label="Boundary setback"
        help="From the site edge to the first table."
      >
        <InputGroup>
          <Input defaultValue="10" inputMode="decimal" />
          <InputAddon>m</InputAddon>
        </InputGroup>
      </Field>
      <Field label="Max DC capacity">
        <InputGroup>
          <Input defaultValue="62.5" inputMode="decimal" />
          <InputAddon>MWp</InputAddon>
        </InputGroup>
      </Field>
    </FormRow>
  </>
);

const Page = () => (
  <form>
    <FormSection
      title="Site"
      description="Where the plant is and what limits it."
    >
      <Site />
    </FormSection>
    <FormSection
      title="Modules"
      description="Choose from the library or enter a datasheet."
    >
      <Field label="Module">
        <Select defaultValue="580">
          <option value="580">Waaree WSMDi-580 · 580 Wp bifacial</option>
        </Select>
      </Field>
      <FormRow>
        <Field label="Modules per string">
          <Input defaultValue="28" inputMode="numeric" />
        </Field>
        <SegmentedControl label="Orientation" defaultValue="portrait">
          <Segment value="portrait">Portrait</Segment>
          <Segment value="landscape">Landscape</Segment>
        </SegmentedControl>
      </FormRow>
    </FormSection>
  </form>
);

const meta = preview.meta({
  title: "Components/Forms/Form section",
  component: FormSection,
  subcomponents: { FormRow },
  args: { title: "Site", children: null },
  render: Page,
});

const boxes = (canvas: {
  getByRole: (role: "heading", o: { name: string }) => HTMLElement;
  getByLabelText: (label: string) => HTMLElement;
}) => ({
  head: canvas.getByRole("heading", { name: "Site" }).getBoundingClientRect(),
  first: canvas.getByLabelText("Project name").getBoundingClientRect(),
  second: canvas.getByLabelText("State").getBoundingClientRect(),
});

/** The approved FormSection card, rebuilt from the components. */
export const Card = meta.story({ tags: ["!test"], globals: atDesktop });

/** From 1024px the heading is a column of its own, and a row holds two fields. */
export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const { head, first, second } = boxes(canvas);
    await expect(first.left - head.left).toBe(
      token("settings-aside-width") + token("space-8"),
    );
    await expect(second.top).toBe(first.top);
    await expect(second.left).toBeGreaterThan(first.right);
    await expect(second.right - first.left).toBe(token("container-prose"));
  },
});

/** On a phone everything is one column. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const { head, first, second } = boxes(canvas);
    await expect(first.top).toBeGreaterThan(head.bottom);
    await expect(second.top).toBeGreaterThan(first.bottom);
    await expect(second.left).toBe(first.left);
  },
});

/** A card with actions that are always there. */
export const InACard = meta.story({
  render: () => (
    <FormSection
      card
      title="Site"
      description="Where the plant is and what limits it."
      footer={<Button size="sm">View on a map</Button>}
    >
      <Site />
    </FormSection>
  ),
});

function SettingsSection() {
  const [saved, setSaved] = useState("Rensaar Projects");
  const [name, setName] = useState(saved);
  return (
    <FormSection
      card
      title="Workspace details"
      description="Shown on exported layouts, invoices and reports."
      save={{
        unsaved: name !== saved,
        message: "Unsaved changes",
        discardLabel: "Discard",
        saveLabel: "Save changes",
        onSave: () => {
          setSaved(name);
        },
        onDiscard: () => {
          setName(saved);
        },
      }}
    >
      <Field label="Company name">
        <Input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
      </Field>
    </FormSection>
  );
}

/**
 * On a settings page each card saves on its own. Its footer is there only
 * while it has unsaved changes: type in the field to see it.
 */
export const SavesOnItsOwn = meta.story({
  render: () => <SettingsSection />,
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Company name" });
    const status = canvas.getByRole("status");
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
    // The first change brings the footer in, says so, and leaves the focus.
    await userEvent.type(field, " India");
    await expect(field).toHaveFocus();
    await expect(status.textContent).toBe("Unsaved changes");
    const discard = canvas.getByRole("button", { name: "Discard" });
    const save = canvas.getByRole("button", { name: "Save changes" });
    await waitFor(() => expect(save).toBeVisible());
    const footer = save.parentElement;
    if (!footer) throw new Error("no footer");
    await expect(getComputedStyle(footer).backgroundColor).toBe(
      rgb("color-bg-subtle"),
    );
    await expect(getComputedStyle(footer).animationName).toBe("rw-enter-up");
    await expect(
      styleWhen(footer, "prefers-reduced-motion", "animation-name"),
    ).toBe("none");
    // On a phone the message gives way, and the buttons stay side by side.
    await expect(discard.getBoundingClientRect().top).toBe(
      save.getBoundingClientRect().top,
    );
    await expect(footer.scrollWidth).toBeLessThanOrEqual(footer.clientWidth);
    // Discard takes it away, and the focus goes back to the field.
    await userEvent.tab();
    await expect(discard).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(field).toHaveValue("Rensaar Projects");
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
    await expect(status.textContent).toBe("");
    await waitFor(() => expect(field).toHaveFocus());
  },
});
