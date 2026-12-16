import {
  Card as CardBox,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  ChartEmpty,
  ChartError,
  ChartHint,
  ChartLegend,
  ChartLoading,
} from "@rensaar/ui";
import type { ReactNode } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Chart parts",
  component: ChartHint,
  subcomponents: { ChartLegend, ChartLoading, ChartEmpty, ChartError },
  args: {
    title: "Apr 2026",
    rows: [
      {
        label: "Actual",
        value: "9,600 MWh",
        color: "var(--rw-color-chart-1)",
      },
    ],
  },
});

const blocks = [
  { label: "Block D", value: "17 GWh", color: "var(--rw-color-chart-4)" },
  { label: "Block C", value: "24 GWh", color: "var(--rw-color-chart-3)" },
  { label: "Block B", value: "29 GWh", color: "var(--rw-color-chart-2)" },
  { label: "Block A", value: "36 GWh", color: "var(--rw-color-chart-1)" },
];

/** The approved ChartHint card: one series, a stack and a comparison. */
export const Card = meta.story({
  render: (args) => (
    <div className="flex flex-wrap items-start gap-6">
      <ChartHint {...args} />
      <ChartHint
        title="Oct 2026"
        rows={blocks}
        total={{ label: "Total", value: "106 GWh" }}
      />
      <ChartHint
        title="Apr 2026"
        rows={[
          ...args.rows,
          {
            label: "P50 forecast",
            value: "9,000 MWh",
            color: "var(--rw-color-chart-5)",
          },
        ]}
        comparison={{ direction: "up", label: "6.7% above forecast" }}
      />
      <ChartHint
        {...args}
        title="May 2026"
        comparison={{ direction: "down", label: "3.1% below forecast" }}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const delta = canvas.getByText(/6\.7% above/);
    await expect(getComputedStyle(delta).color).toBe(rgb("color-success-text"));
    await expect(getComputedStyle(canvas.getByText(/3\.1% below/)).color).toBe(
      rgb("color-danger-text"),
    );
  },
});

/** Six rows at most. */
export const ManyRows = meta.story({
  args: {
    title: "Oct 2026",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H"].map((block) => ({
      label: `Block ${block}`,
      value: "12 GWh",
      color: "var(--rw-color-chart-1)",
    })),
  },
});

const Frame = ({ children }: { children: ReactNode }) => (
  <CardBox>
    <CardHeader>
      <CardHeading>
        <CardTitle>Energy yield</CardTitle>
        <CardDescription>MWh per month, 2026</CardDescription>
      </CardHeading>
    </CardHeader>
    <CardBody>{children}</CardBody>
  </CardBox>
);
const retry = fn();

/** The approved ChartStates card: loading, no data, and a load that failed. */
export const States = meta.story({
  render: () => (
    <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
      <Frame>
        <ChartLoading />
      </Frame>
      <Frame>
        <ChartEmpty
          title="No yield data yet"
          description="It appears after the plant's first full month online."
        />
      </Frame>
      <Frame>
        <ChartError onRetry={retry} />
      </Frame>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // Every state is as tall as the chart, so nothing jumps.
    for (const heading of canvas.getAllByText("Energy yield")) {
      const body = heading.closest("[data-card]")?.lastElementChild;
      await expect(
        body?.firstElementChild?.getBoundingClientRect().height,
      ).toBe(token("chart-min-height"));
    }
    await expect(
      canvasElement.querySelector("[aria-busy=true]"),
    ).toHaveTextContent("Loading chart");
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(retry).toHaveBeenCalled();
  },
});

export const Dark = meta.story({
  tags: ["!test"],
  render: Card.input.render,
  globals: { theme: "dark" },
});
export const Mobile = meta.story({
  tags: ["!test"],
  render: States.input.render,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: States.input.render,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: States.input.render,
  globals: atDesktop,
});
