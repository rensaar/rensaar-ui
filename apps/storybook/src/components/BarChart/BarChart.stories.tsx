import {
  BarChart,
  Card as CardBox,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  ChartLegend,
  type ChartSeries,
} from "@rensaar/ui";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const yields = [
  6480, 7320, 8280, 8640, 7800, 5400, 4680, 5160, 6120, 6600, 6240,
];
const data = months.map((month, i) => ({
  month,
  actual: yields[i],
  forecast: i === 11 ? 5970 : undefined,
}));
const series: ChartSeries[] = [
  { key: "actual", label: "Actual" },
  { key: "forecast", label: "Forecast", forecast: true },
];

const meta = preview.meta({
  title: "Components/Bar chart",
  component: BarChart,
  subcomponents: { ChartLegend },
  args: {
    "aria-label": "Energy yield, MWh per month, 2026",
    data,
    category: "month",
    categoryLabel: "Month",
    series,
    format: (value) => `${value.toLocaleString("en-IN")} MWh`,
    formatTitle: (row) => `${String(row.month ?? row.quarter)} 2026`,
  },
  render: (args) => (
    <CardBox>
      <CardHeader>
        <CardHeading>
          <CardTitle>Energy yield</CardTitle>
          <CardDescription>
            MWh per {args.categoryLabel.toLowerCase()}, 2026
          </CardDescription>
        </CardHeading>
        <ChartLegend series={args.series} />
      </CardHeader>
      <CardBody>
        <BarChart {...args} />
      </CardBody>
    </CardBox>
  ),
});

const bars = (root: HTMLElement) =>
  waitFor(async () => {
    const found = root.querySelectorAll<SVGPathElement>(
      ".recharts-bar-rectangle path",
    );
    await expect(found.length).toBeGreaterThan(0);
    return [...found];
  });

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const all = await bars(canvasElement);
    await expect(all).toHaveLength(12);
    const [jan] = all;
    const dec = all.at(-1);
    if (!jan || !dec) throw new Error("no bars");
    await expect(getComputedStyle(jan).fill).toBe(rgb("color-chart-1"));
    await expect(getComputedStyle(dec).fill).toBe("none");
    await expect(getComputedStyle(dec).stroke).toBe(rgb("color-chart-5"));
    const figure = canvas.getByRole("figure");
    await expect(figure.getBoundingClientRect().height).toBe(
      token("chart-min-height"),
    );
  },
});

/** Each bar's number, on hover or with the arrow keys. */
export const Hint = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await bars(canvasElement);
    await userEvent.tab();
    await expect(
      canvas.getByRole("application", { name: /^Energy yield/ }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const hint = canvas.getByRole("status");
    const value = await within(hint).findByText("8,280 MWh");
    await expect(value).toBeVisible();
    await expect(getComputedStyle(value).color).toBe(rgb("color-text-strong"));
    await expect(getComputedStyle(within(hint).getByText("Actual")).color).toBe(
      rgb("color-text-muted"),
    );
  },
});

/** Up to four series, in the same order of colours everywhere. */
export const Grouped = meta.story({
  args: {
    "aria-label": "Energy yield by site, MWh per quarter, 2026",
    categoryLabel: "Quarter",
    category: "quarter",
    data: [
      { quarter: "Q1", pavagada: 22080, bhadla: 31400, rewa: 14200 },
      { quarter: "Q2", pavagada: 21840, bhadla: 33900, rewa: 15100 },
      { quarter: "Q3", pavagada: 15960, bhadla: 27800, rewa: 10900 },
      { quarter: "Q4", pavagada: 18810, bhadla: 29300, rewa: 12700 },
    ],
    series: [
      { key: "pavagada", label: "Pavagada" },
      { key: "bhadla", label: "Bhadla" },
      { key: "rewa", label: "Rewa" },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(await bars(canvasElement)).toHaveLength(12);
  },
});

/** The names in the legend switch their series off and on. One always stays. */
export const Toggles = meta.story({
  args: Grouped.composed.args,
  render: function Toggles(args) {
    const [off, setOff] = useState<string[]>([]);
    return (
      <CardBox>
        <CardHeader>
          <CardHeading>
            <CardTitle>Energy yield by site</CardTitle>
            <CardDescription>MWh per quarter, 2026</CardDescription>
          </CardHeading>
          <ChartLegend
            series={args.series}
            hiddenSeries={off}
            onHiddenSeriesChange={setOff}
          />
        </CardHeader>
        <CardBody>
          <BarChart {...args} hiddenSeries={off} />
        </CardBody>
      </CardBox>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const before = await bars(canvasElement);
    await expect(before).toHaveLength(12);
    const bhadla = canvas.getByRole("button", { name: "Bhadla" });
    await userEvent.click(bhadla);
    await expect(bhadla).toHaveAttribute("aria-pressed", "false");
    await expect(getComputedStyle(bhadla).textDecorationLine).toBe(
      "line-through",
    );
    await waitFor(async () => {
      await expect(await bars(canvasElement)).toHaveLength(8);
    });
    // The others keep their colours.
    const rewa = (await bars(canvasElement)).at(-1);
    if (!rewa) throw new Error("no bars");
    await expect(getComputedStyle(rewa).fill).toBe(rgb("color-chart-3"));
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
