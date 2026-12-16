import { layout } from "@rensaar/tokens";
import { Grid, GridCell, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Layout/Grid",
  component: Grid,
});

function Cell({ label, span }: { label: string; span?: 3 | 4 | 6 | 8 | 12 }) {
  return (
    <GridCell
      span={span}
      className="rounded-md border border-default bg-subtle p-2"
    >
      <Text as="span" variant="xs" tone="muted">
        {label}
      </Text>
    </GridCell>
  );
}

const Demo = () => (
  <Grid data-testid="grid">
    <Cell label="span 4" />
    <Cell label="span 4" />
    <Cell label="span 4" />
    <Cell label="span 8" span={8} />
    <Cell label="span 4" />
    <Cell label="span 3" span={3} />
    <Cell label="span 3" span={3} />
    <Cell label="span 6" span={6} />
    <Cell label="span 12" span={12} />
  </Grid>
);

const columns = (el: HTMLElement) =>
  getComputedStyle(el).gridTemplateColumns.split(" ").length;

/** How many columns each cell covers, in order. */
const spans = (grid: HTMLElement) => {
  const tracks = columns(grid);
  const gap = Number.parseFloat(getComputedStyle(grid).columnGap);
  const track = (grid.clientWidth + gap) / tracks;
  return [...grid.children].map((cell) =>
    Math.round((cell.getBoundingClientRect().width + gap) / track),
  );
};

export const Default = meta.story({ render: Demo });

export const Mobile = meta.story({
  render: Demo,
  globals: atMobile,
  play: async ({ canvas }) => {
    const grid = canvas.getByTestId("grid");
    await expect(columns(grid)).toBe(4);
    // Every cell spans the full row on mobile.
    await expect(new Set(spans(grid))).toEqual(new Set([4]));
    // A cell is its own element, round its content.
    const [cell] = canvas.getAllByText("span 4");
    await expect(cell?.parentElement?.parentElement).toBe(grid);
  },
});

export const Tablet = meta.story({
  render: Demo,
  globals: atTablet,
  play: async ({ canvas }) => {
    const grid = canvas.getByTestId("grid");
    await expect(columns(grid)).toBe(8);
    await expect(getComputedStyle(grid).columnGap).toBe(
      layout["grid-gutter-tablet"],
    );
    // 3 and 4 go two to a row; the wider ones take a row each.
    await expect(spans(grid)).toEqual([4, 4, 4, 8, 4, 4, 4, 8, 8]);
  },
});

export const Desktop = meta.story({
  render: Demo,
  globals: atDesktop,
  play: async ({ canvas }) => {
    const grid = canvas.getByTestId("grid");
    await expect(columns(grid)).toBe(12);
    await expect(getComputedStyle(grid).columnGap).toBe(
      layout["grid-gutter-desktop"],
    );
    await expect(spans(grid)).toEqual([4, 4, 4, 8, 4, 3, 3, 6, 12]);
  },
});
