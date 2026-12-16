import {
  Avatar,
  Badge,
  Button,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Icon,
  Text,
  type DescriptionListProps,
} from "@rensaar/ui";
import { Copy } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Details = (props: DescriptionListProps) => (
  <DescriptionList aria-label="Project details" {...props}>
    <DescriptionItem>
      <DescriptionTerm>Customer</DescriptionTerm>
      <DescriptionDetails>Greenko Energies Pvt. Ltd.</DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Project ID</DescriptionTerm>
      <DescriptionDetails className="flex items-center gap-2">
        <Text as="code" variant="code" tone="strong">
          prj_8f2kq91
        </Text>
        <Button variant="ghost" size="sm" iconOnly aria-label="Copy project ID">
          <Icon icon={Copy} />
        </Button>
      </DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Status</DescriptionTerm>
      <DescriptionDetails>
        <Badge tone="success">Exported</Badge>
      </DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>DC / AC ratio</DescriptionTerm>
      <DescriptionDetails numeric>1.28</DescriptionDetails>
    </DescriptionItem>
    <DescriptionItem>
      <DescriptionTerm>Owner</DescriptionTerm>
      <DescriptionDetails className="flex items-center gap-2">
        <Avatar size="xs" name="Arun Patra" />
        Arun Patra
      </DescriptionDetails>
    </DescriptionItem>
  </DescriptionList>
);

const meta = preview.meta({
  title: "Components/Description list",
  component: DescriptionList,
  render: Details,
});

/** Nothing pokes out of the list sideways. */
async function noOverflow(dl: HTMLElement) {
  await expect(dl.scrollWidth).toBeLessThanOrEqual(dl.clientWidth);
  for (const dd of dl.querySelectorAll("dd"))
    await expect(dd.getBoundingClientRect().right).toBeLessThanOrEqual(
      dl.getBoundingClientRect().right + 0.5,
    );
}

/** The approved Description list card, rebuilt from the component. */
export const Card = meta.story({
  render: (args) => (
    <div className="max-w-dialog-width-md">
      <Details {...args} />
    </div>
  ),
});

/** It follows its container, not the viewport. */
export const NarrowContainer = meta.story({
  globals: atDesktop,
  render: (args) => (
    <div className="w-popover-width">
      <DescriptionList aria-label="Project" {...args}>
        <DescriptionItem>
          <DescriptionTerm>Capacity</DescriptionTerm>
          <DescriptionDetails numeric>12.40 MWp</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Site</DescriptionTerm>
          <DescriptionDetails>Bhadla, Rajasthan</DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
    </div>
  ),
  play: async ({ canvas }) => {
    const term = canvas.getByText("Capacity").getBoundingClientRect();
    // Two fifths of the width, less than the fixed column of a wide list.
    await expect(term.width).toBeLessThan(token("details-label-width"));
  },
});

/** Long text wraps; an unbroken ID breaks rather than overflowing. */
export const LongValues = meta.story({
  globals: atMobile,
  render: (args) => (
    <DescriptionList aria-label="Revision" {...args}>
      <DescriptionItem>
        <DescriptionTerm>Note</DescriptionTerm>
        <DescriptionDetails>
          Moved the inverter stations to the north edge of the block so the
          cable runs to the pooling substation stay under the voltage-drop
          limit, and re-checked the row spacing for winter shading.
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Layout ID</DescriptionTerm>
        <DescriptionDetails>
          <Text as="code" variant="code">
            lay_01HZX8Q4K7M2N9P3R5T6V8W0Y2A4C6E8G0J2L4N6Q8S0U2W4Y6
          </Text>
        </DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  ),
  play: async ({ canvas }) => {
    await noOverflow(canvas.getByLabelText("Revision"));
  },
});

/** A long label wraps in its own column and keeps its distance from the value. */
export const LongLabels = meta.story({
  globals: atTablet,
  render: (args) => (
    <div className="flex flex-col gap-6">
      {(["md", "sm"] as const).map((size) => (
        <DescriptionList
          key={size}
          aria-label={`Module, ${size}`}
          {...args}
          size={size}
        >
          <DescriptionItem>
            <DescriptionTerm>
              Temperature coefficient of current
            </DescriptionTerm>
            <DescriptionDetails numeric>5.9 mA/°C</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Maximum system voltage</DescriptionTerm>
            <DescriptionDetails numeric>1,500 V</DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const term of canvas.getAllByRole("term")) {
      const value = term.nextElementSibling?.getBoundingClientRect();
      const textEnd =
        term.getBoundingClientRect().right -
        px(getComputedStyle(term).paddingRight);
      await expect(value && value.left - textEnd).toBe(token("space-3"));
      await expect(term.scrollWidth).toBeLessThanOrEqual(term.clientWidth);
    }
  },
});

/** A term with two values: the second sits under the first. */
export const SeveralValues = meta.story({
  render: (args) => (
    <DescriptionList aria-label="Revision" {...args}>
      <DescriptionItem>
        <DescriptionTerm>Authors</DescriptionTerm>
        <DescriptionDetails>Asha Rao</DescriptionDetails>
        <DescriptionDetails>Arun Patra</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Date</DescriptionTerm>
        <DescriptionDetails numeric>11 Dec 2026</DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  ),
  play: async ({ canvas }) => {
    const first = canvas.getByText("Asha Rao").getBoundingClientRect();
    const second = canvas.getByText("Arun Patra").getBoundingClientRect();
    await expect(Math.abs(first.left - second.left)).toBeLessThan(1);
    await expect(second.top).toBeGreaterThanOrEqual(first.bottom);
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    // Side by side on a phone too.
    const term = canvas.getByText("Customer").getBoundingClientRect();
    const value = canvas.getByText(/^Greenko/).getBoundingClientRect();
    await expect(term.right).toBeLessThanOrEqual(value.left);
    await expect(Math.abs(term.top - value.top)).toBeLessThan(1);
    await noOverflow(canvas.getByLabelText("Project details"));
  },
});

export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });

export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const term = canvas.getByText("Customer");
    const s = getComputedStyle(term);
    await expect(s.color).toBe(rgb("color-text-muted"));
    await expect(px(s.width)).toBe(token("details-label-width"));
    const ratio = getComputedStyle(canvas.getByText("1.28"));
    await expect(ratio.color).toBe(rgb("color-text-strong"));
    await expect(ratio.fontVariantNumeric).toBe("tabular-nums");
    await expect(
      getComputedStyle(canvas.getByText(/^Greenko/)).fontVariantNumeric,
    ).toBe("normal");
    await noOverflow(canvas.getByLabelText("Project details"));
  },
});
