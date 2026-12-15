import {
  Card as CardBox,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  ChartLegend,
  StackedBarChart,
} from "@rensaar/ui";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const data = [
  { month: "Jul", a: 28, b: 22, c: 18, d: 12 },
  { month: "Aug", a: 30, b: 24, c: 20, d: 14 },
  { month: "Sep", a: 34, b: 27, c: 23, d: 16 },
  { month: "Oct", a: 36, b: 29, c: 24, d: 17 },
  { month: "Nov", a: 35, b: 28, c: 24, d: 16 },
  { month: "Dec", a: 26, b: 20, c: 16, d: 11 },
];

const meta = preview.meta({
  title: "Components/Stacked bar chart",
  component: StackedBarChart,
  subcomponents: { ChartLegend },
  args: {
    "aria-label": "Generation by block, last six months",
    data,
    category: "month",
    categoryLabel: "Month",
    series: [
      { key: "a", label: "Block A" },
      { key: "b", label: "Block B" },
      { key: "c", label: "Block C" },
      { key: "d", label: "Block D" },
    ],
    format: (value) => `${String(value)} GWh`,
    formatTitle: (row) => `${String(row.month)} 2026`,
  },
  render: function Framed(args) {
    const [off, setOff] = useState<string[]>([]);
    return (
      <CardBox>
        <CardHeader>
          <CardHeading>
            <CardTitle>Generation by block</CardTitle>
            <CardDescription>GWh per month · last 6 months</CardDescription>
          </CardHeading>
          <ChartLegend
            series={args.series}
            hiddenSeries={off}
            onHiddenSeriesChange={setOff}
          />
        </CardHeader>
        <CardBody>
          <StackedBarChart {...args} hiddenSeries={off} />
        </CardBody>
      </CardBox>
    );
  },
});

const bars = (root: HTMLElement) =>
  waitFor(async () => {
    const found = [
      ...root.querySelectorAll<SVGPathElement>(".recharts-bar-rectangle path"),
    ];
    await expect(found.length).toBeGreaterThan(0);
    return found;
  });

/** The approved card: October, with its hint. */
export const Card = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const all = await bars(canvasElement);
    await expect(all).toHaveLength(24);
    const [bottom, next] = [all[0], all[6]].map((p) =>
      p?.getBoundingClientRect(),
    );
    if (!bottom || !next) throw new Error("no bars");
    await expect(bottom.top - next.bottom).toBeCloseTo(1, 0);
    await expect(bottom.width).toBeGreaterThanOrEqual(token("control-xs"));
    canvas.getByRole("application").focus();
    await userEvent.keyboard("{Home}{ArrowRight}{ArrowRight}{ArrowRight}");
    const hint = canvas.getByRole("status");
    await expect(await within(hint).findByText("106 GWh")).toBeVisible();
    // Read from the top of the stack down.
    await expect(
      within(hint)
        .getAllByRole("listitem")
        .map((i) => i.textContent),
    ).toEqual([
      "Block D 17 GWh",
      "Block C 24 GWh",
      "Block B 29 GWh",
      "Block A 36 GWh",
    ]);
  },
});

/** A fifth, "Other", is slate. */
export const WithOther = meta.story({
  args: {
    data: data.map((row) => ({ ...row, other: 8 })),
    series: [
      { key: "a", label: "Block A" },
      { key: "b", label: "Block B" },
      { key: "c", label: "Block C" },
      { key: "d", label: "Block D" },
      { key: "other", label: "Other" },
    ],
  },
  play: async ({ canvasElement }) => {
    const last = (await bars(canvasElement)).at(-1);
    if (!last) throw new Error("no bars");
    await expect(getComputedStyle(last).fill).toBe(rgb("color-chart-5"));
  },
});

/** With many categories the bars keep their width and the plot scrolls. */
export const ManyMonths = meta.story({
  globals: atMobile,
  args: {
    data: Array.from({ length: 24 }, (_, i) => ({
      ...data[i % 6],
      month: `M${String(i + 1)}`,
    })),
  },
  play: async ({ canvasElement }) => {
    const [first] = await bars(canvasElement);
    const width = first?.getBoundingClientRect().width ?? 0;
    await expect(Math.round(width)).toBeGreaterThanOrEqual(token("control-xs"));
  },
});

export const Dark = meta.story({
  tags: ["!test"],
  play: Card.input.play,
  globals: { theme: "dark" },
});
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
