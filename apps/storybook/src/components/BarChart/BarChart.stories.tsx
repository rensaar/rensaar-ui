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
  EmptyState,
  Skeleton,
} from "@rensaar/ui";
import { ChartColumn } from "lucide-react";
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
    const hint = canvasElement.querySelector<HTMLElement>(
      ".recharts-tooltip-wrapper",
    );
    if (!hint) throw new Error("no hint");
    const value = within(hint).getByText("8,280");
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

/** While it loads, a block as tall as the chart. */
export const Loading = meta.story({
  render: () => (
    <CardBox aria-busy="true" aria-label="Energy yield">
      <CardHeader>
        <CardHeading>
          <CardTitle>Energy yield</CardTitle>
          <CardDescription>MWh per month, 2026</CardDescription>
        </CardHeading>
      </CardHeader>
      <CardBody>
        <Skeleton className="h-chart-min-height" />
      </CardBody>
    </CardBox>
  ),
});

/** With nothing to show, say why instead of drawing empty axes. */
export const Empty = meta.story({
  render: () => (
    <CardBox>
      <CardHeader>
        <CardHeading>
          <CardTitle>Energy yield</CardTitle>
        </CardHeading>
      </CardHeader>
      <CardBody>
        <EmptyState
          icon={ChartColumn}
          title="No yield yet"
          description="Numbers appear here a day after the site starts."
        />
      </CardBody>
    </CardBox>
  ),
});

export const Dark = meta.story({ globals: { theme: "dark" } });
export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
