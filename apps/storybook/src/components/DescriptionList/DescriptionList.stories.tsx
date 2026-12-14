import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Tag,
  Text,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Description list",
  component: DescriptionList,
  // ARCHITECTURE §8.4: not in the design system yet.
  tags: ["extension"],
  render: (args) => (
    <DescriptionList aria-label="Build" {...args}>
      <DescriptionItem>
        <DescriptionTerm>Version</DescriptionTerm>
        <DescriptionDetails numeric>1.5.0</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Commit</DescriptionTerm>
        <DescriptionDetails>
          <Text as="code" variant="code">
            8f0f35c4a1e9d2b7c6f30e8a5d4b19c27e6f0a3d
          </Text>
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Built</DescriptionTerm>
        <DescriptionDetails numeric>14 Dec 2026, 16:40 IST</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Status</DescriptionTerm>
        <DescriptionDetails>
          <Tag tone="success">Live</Tag>
        </DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  ),
});

/** Each term's box and its value's, in order. */
function pairs(canvas: { getAllByRole: (role: string) => HTMLElement[] }) {
  const terms = canvas.getAllByRole("term");
  const values = canvas.getAllByRole("definition");
  return terms.map((t, i) => {
    const v = values[i];
    if (!v) throw new Error(`no value for term ${String(i)}`);
    return {
      term: t.getBoundingClientRect(),
      value: v.getBoundingClientRect(),
    };
  });
}

/** Nothing pokes out of the list sideways. */
async function noOverflow(dl: HTMLElement) {
  await expect(dl.scrollWidth).toBeLessThanOrEqual(dl.clientWidth);
  for (const dd of dl.querySelectorAll("dd")) {
    await expect(dd.getBoundingClientRect().right).toBeLessThanOrEqual(
      dl.getBoundingClientRect().right + 0.5,
    );
  }
}

export const SideBySide = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    for (const { term, value } of pairs(canvas)) {
      // Term in the first column, value beside it on the same line.
      await expect(term.right).toBeLessThan(value.left);
      await expect(Math.abs(term.top - value.top)).toBeLessThan(term.height);
    }
    const term = canvas.getByText("Version");
    const s = getComputedStyle(term);
    await expect(s.color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(canvas.getByText("1.5.0")).color).toBe(
      rgb("color-text"),
    );
    await expect(
      getComputedStyle(canvas.getByText("1.5.0")).fontVariantNumeric,
    ).toBe("tabular-nums");
    await noOverflow(canvas.getByLabelText("Build"));
  },
});

export const Stacked = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    for (const { term, value } of pairs(canvas)) {
      // The term above its value, both from the left edge.
      await expect(value.top).toBeGreaterThanOrEqual(term.bottom - 0.5);
      await expect(Math.abs(term.left - value.left)).toBeLessThan(1);
    }
    await noOverflow(canvas.getByLabelText("Build"));
  },
});

export const Tablet = meta.story({
  globals: atTablet,
  play: async ({ canvas }) => {
    for (const { term, value } of pairs(canvas)) {
      await expect(term.right).toBeLessThan(value.left);
    }
  },
});

export const Dark = meta.story({
  globals: { ...atDesktop, theme: "dark" },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByText("Commit")).color).toBe(
      rgb("color-text-muted"),
    );
    await expect(getComputedStyle(canvas.getByText("1.5.0")).color).toBe(
      rgb("color-text"),
    );
  },
});

/** It follows its container, not the viewport: a narrow column stacks. */
export const NarrowContainer = meta.story({
  globals: atDesktop,
  render: (args) => (
    <div className="grid grid-cols-3 gap-4">
      <DescriptionList aria-label="Project" {...args}>
        <DescriptionItem>
          <DescriptionTerm>Capacity</DescriptionTerm>
          <DescriptionDetails numeric>12.4 MWp</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Site</DescriptionTerm>
          <DescriptionDetails>Bhadla, Rajasthan</DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const { term, value } of pairs(canvas)) {
      await expect(value.top).toBeGreaterThanOrEqual(term.bottom - 0.5);
    }
  },
});

/** Long text wraps; an unbroken hash breaks rather than overflowing. */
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

const withoutItems: typeof meta.input.render = (args) => (
  <DescriptionList aria-label="Revision" {...args}>
    <DescriptionTerm>Status</DescriptionTerm>
    <DescriptionDetails>
      <Tag tone="warning">In review</Tag>
    </DescriptionDetails>
    <DescriptionTerm>Date</DescriptionTerm>
    <DescriptionDetails numeric>11 Dec 2026</DescriptionDetails>
    <DescriptionTerm>Authors</DescriptionTerm>
    <DescriptionDetails>A. Patra</DescriptionDetails>
    <DescriptionDetails>P. Rao</DescriptionDetails>
  </DescriptionList>
);

/** Terms and values written straight into the list, without items. */
export const WithoutItems = meta.story({
  globals: atMobile,
  render: withoutItems,
  play: async ({ canvas }) => {
    const status = canvas.getByText("Status").getBoundingClientRect();
    const date = canvas.getByText("Date").getBoundingClientRect();
    const inReview = canvas.getByText("In review").getBoundingClientRect();
    // A pair's gap is wider than the gap inside it.
    await expect(date.top - inReview.bottom).toBeGreaterThan(
      inReview.top - status.bottom,
    );
  },
});

export const WithoutItemsDesktop = meta.story({
  render: withoutItems,
  globals: atDesktop,
  play: async ({ canvas }) => {
    const authors = canvas.getByText("Authors").getBoundingClientRect();
    const first = canvas.getByText("A. Patra").getBoundingClientRect();
    const second = canvas.getByText("P. Rao").getBoundingClientRect();
    await expect(authors.right).toBeLessThan(first.left);
    // A second value for the same term sits under the first.
    await expect(Math.abs(first.left - second.left)).toBeLessThan(1);
    await expect(second.top).toBeGreaterThan(first.top);
  },
});
