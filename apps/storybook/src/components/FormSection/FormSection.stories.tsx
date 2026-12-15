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
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { token } from "../checks";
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

/** As on a settings page: the fields are a card, which saves on its own. */
export const InACard = meta.story({
  render: () => (
    <FormSection
      card
      title="Site"
      description="Where the plant is and what limits it."
      footer={
        <>
          <Button variant="ghost" size="sm">
            Discard
          </Button>
          <Button variant="primary" size="sm">
            Save changes
          </Button>
        </>
      }
    >
      <Site />
    </FormSection>
  ),
});
