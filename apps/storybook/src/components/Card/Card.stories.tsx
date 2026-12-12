import {
  Card,
  CardBody,
  CardKicker,
  CardMeta,
  CardTitle,
  Grid,
  GridCell,
  Icon,
} from "@rensaar/ui";
import { Calendar } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, transparent } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Card",
  component: Card,
  argTypes: {
    elevation: { control: "inline-radio", options: ["none", "sm", "md", "lg"] },
  },
});

const Content = ({ title = "Plant layout" }: { title?: string }) => (
  <>
    <CardKicker>Getting started</CardKicker>
    <CardTitle>{title}</CardTitle>
    <CardBody>
      Draw the boundary, pick a module and a tracker, and get a layout with
      strings and inverters placed.
    </CardBody>
    <CardMeta>
      <Icon icon={Calendar} size="meta" />
      Updated 12 Dec 2026
    </CardMeta>
  </>
);

export const Default = meta.story({
  args: { className: "max-w-tablet", children: <Content /> },
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { name: "Plant layout" });
    const card = title.parentElement;
    if (!card) throw new Error("The title sits inside the card.");
    const s = getComputedStyle(card);
    await expect(s.backgroundColor).toBe(transparent());
    await expect(s.borderTopColor).toBe(rgb("color-divider"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(
      card.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(4);
    await expect(
      getComputedStyle(canvas.getByText("Getting started")).color,
    ).toBe(rgb("color-accent"));
  },
});

export const Elevations = meta.story({
  render: () => (
    <Grid>
      {(["none", "sm", "md", "lg"] as const).map((e) => (
        <GridCell key={e} span={3}>
          <Card elevation={e}>
            <CardTitle>{`Elevation ${e}`}</CardTitle>
            <CardBody>Only for a card that genuinely floats.</CardBody>
          </Card>
        </GridCell>
      ))}
    </Grid>
  ),
});

export const AsListItem = meta.story({
  render: () => (
    <ul className="grid list-none gap-gutter-mobile p-0 tablet:grid-cols-2">
      {["Survey", "Layout"].map((t) => (
        <Card key={t} asChild>
          <li>
            <CardTitle>{t}</CardTitle>
            <CardBody>A card in a list.</CardBody>
          </li>
        </Card>
      ))}
    </ul>
  ),
});

/** One card per row on mobile, two on tablet, three on desktop. */
const Cards = () => (
  <Grid data-testid="cards">
    {["Plant layout", "Energy yield", "Cable schedule"].map((t) => (
      <GridCell key={t}>
        <Card className="h-full">
          <Content title={t} />
        </Card>
      </GridCell>
    ))}
  </Grid>
);

const perRow = (grid: HTMLElement) => {
  const tops = [...grid.children].map((c) => c.getBoundingClientRect().top);
  return tops.filter((t) => t === tops[0]).length;
};

export const Mobile = meta.story({
  render: Cards,
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(perRow(canvas.getByTestId("cards"))).toBe(1);
  },
});

export const Tablet = meta.story({
  render: Cards,
  globals: atTablet,
  play: async ({ canvas }) => {
    await expect(perRow(canvas.getByTestId("cards"))).toBe(2);
  },
});

export const Desktop = meta.story({
  render: Cards,
  globals: atDesktop,
  play: async ({ canvas }) => {
    await expect(perRow(canvas.getByTestId("cards"))).toBe(3);
  },
});
