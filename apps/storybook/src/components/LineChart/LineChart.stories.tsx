import {
  Card as CardBox,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  ChartLegend,
  LineChart,
} from "@rensaar/ui";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const actual = [
  6200, 7100, 8800, 9600, 9200, 6400, 5200, 5800, 7400, 8000, 7000, 6600,
];
const forecast = [
  6000, 6800, 8400, 9000, 9000, 6600, 5600, 6000, 7200, 7600, 7000, 6400,
];
const data = months.map((month, i) => ({
  month,
  actual: actual[i],
  forecast: forecast[i],
}));

const meta = preview.meta({
  title: "Components/Line chart",
  component: LineChart,
  subcomponents: { ChartLegend },
  args: {
    "aria-label": "Energy yield per month, actual against P50 forecast, 2026",
    data,
    category: "month",
    categoryLabel: "Month",
    series: [
      { key: "actual", label: "Actual" },
      { key: "forecast", label: "P50 forecast", forecast: true },
    ],
    area: true,
    reference: { value: 8000, label: "Target 8k" },
    format: (value) => `${value.toLocaleString("en-IN")} MWh`,
    formatTitle: (row) => `${String(row.month)} 2026`,
    comparison: (row) => {
      const change = (Number(row.actual) / Number(row.forecast) - 1) * 100;
      if (change === 0) return null;
      return {
        direction: change > 0 ? "up" : "down",
        label: `${Math.abs(change).toFixed(1)}% ${change > 0 ? "above" : "below"} forecast`,
      };
    },
  },
  render: function Framed(args) {
    const [off, setOff] = useState<string[]>([]);
    return (
      <CardBox>
        <CardHeader>
          <CardHeading>
            <CardTitle>Energy yield</CardTitle>
            <CardDescription>
              MWh per month, 2026 · Pavagada Phase 2
            </CardDescription>
          </CardHeading>
          <ChartLegend
            chart="line"
            series={args.series}
            hiddenSeries={off}
            onHiddenSeriesChange={setOff}
          />
        </CardHeader>
        <CardBody>
          <LineChart {...args} hiddenSeries={off} />
        </CardBody>
      </CardBox>
    );
  },
});

const lines = (root: HTMLElement) =>
  waitFor(async () => {
    const found = [
      ...root.querySelectorAll<SVGPathElement>(".recharts-line-curve"),
    ];
    await expect(found.length).toBeGreaterThan(0);
    return found;
  });

const toApril = async (root: HTMLElement) => {
  const canvas = within(root);
  canvas.getByRole("application").focus();
  await userEvent.keyboard("{Home}{ArrowRight}{ArrowRight}{ArrowRight}");
  return canvas.getByRole("status");
};

/** The approved card: April, with its hint. */
export const Card = meta.story({
  play: async ({ canvasElement }) => {
    const [dashed, main] = await lines(canvasElement);
    if (!dashed || !main) throw new Error("no lines");
    await expect(getComputedStyle(main).stroke).toBe(rgb("color-chart-1"));
    await expect(px(getComputedStyle(main).strokeWidth)).toBe(
      token("chart-line-weight"),
    );
    await expect(getComputedStyle(dashed).stroke).toBe(rgb("color-chart-5"));
    const hint = await toApril(canvasElement);
    await expect(await within(hint).findByText("Apr 2026")).toBeVisible();
    await expect(within(hint).getByText("9,600 MWh")).toBeVisible();
    await expect(within(hint).getByText(/6\.7% above forecast/)).toBeVisible();
    await expect(
      canvasElement.querySelectorAll("[data-chart-dot]"),
    ).toHaveLength(2);
  },
});

/** Home, End and the arrows move along it. Escape and leaving put the hint away. */
export const Keyboard = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await lines(canvasElement);
    const status = canvas.getByRole("status");
    for (let i = 0; i < 3; i++) await userEvent.tab();
    await expect(canvas.getByRole("application")).toHaveFocus();
    await waitFor(() => expect(status).toHaveTextContent("Jan 2026"));
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(status).toHaveTextContent("Dec 2026"));
    // At the end it stays, and the hint turns to the other side.
    await userEvent.keyboard("{ArrowRight}");
    await expect(status).toHaveTextContent("Dec 2026");
    const figure = canvas.getByRole("figure").getBoundingClientRect();
    await expect(status.getBoundingClientRect().right).toBeLessThanOrEqual(
      figure.right,
    );
    await userEvent.keyboard("{Escape}");
    await expect(status).toBeEmptyDOMElement();
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(status).toHaveTextContent("Jan 2026"));
    await userEvent.tab();
    await expect(status).toBeEmptyDOMElement();
  },
});

/** On a phone the plot keeps its width and scrolls, and the hint goes above or below. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas, canvasElement }) => {
    await lines(canvasElement);
    const plot = canvas.getByRole("application");
    await expect(plot.scrollWidth).toBe(token("chart-min-height") * 2.5);
    const hint = await toApril(canvasElement);
    const card = canvasElement.querySelector("[data-card]");
    if (!card) throw new Error("no card");
    await waitFor(async () => {
      const box = hint.getBoundingClientRect();
      const around = card.getBoundingClientRect();
      await expect(box.width).toBeGreaterThan(0);
      await expect(box.left).toBeGreaterThanOrEqual(around.left);
      await expect(box.right).toBeLessThanOrEqual(around.right);
      await expect(box.bottom).toBeLessThanOrEqual(around.bottom);
      const dot = canvasElement.querySelector("[data-chart-dot]");
      await expect(box.top).toBeGreaterThan(
        dot?.getBoundingClientRect().bottom ?? Infinity,
      );
    });
    // The end scrolls into view.
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(plot.scrollLeft).toBeGreaterThan(0));
  },
});

export const Plain = meta.story({
  args: { area: false, reference: undefined, comparison: undefined },
});
export const Dark = meta.story({
  tags: ["!test"],
  play: Card.input.play,
  globals: { theme: "dark" },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
