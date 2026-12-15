import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BarChart } from "./BarChart.tsx";
import { ChartLegend } from "./ChartLegend.tsx";
import { styledSeries } from "./series.ts";

const series = [
  { key: "actual", label: "Actual" },
  { key: "forecast", label: "Forecast", forecast: true },
];

describe("BarChart", () => {
  it("gives its numbers as a table", () => {
    render(
      <BarChart
        aria-label="Energy yield, MWh per month"
        data={[
          { month: "Nov", actual: 124380 },
          { month: "Dec", forecast: 5970 },
        ]}
        category="month"
        categoryLabel="Month"
        series={series}
      />,
    );
    const figure = screen.getByRole("figure", {
      name: "Energy yield, MWh per month",
    });
    const rows = within(figure)
      .getAllByRole("row")
      .map((r) => [...r.children].map((c) => c.textContent));
    expect(rows).toEqual([
      ["Month", "Actual", "Forecast"],
      ["Nov", "1,24,380", "–"],
      ["Dec", "–", "5,970"],
    ]);
  });

  it("gives each series its colour in order, and a forecast the slate one", () => {
    const colours = styledSeries([
      { key: "a", label: "A" },
      { key: "f", label: "F", forecast: true },
      { key: "b", label: "B" },
    ]).map((s) => s.color);
    expect(colours).toEqual([
      "var(--rw-color-chart-1)",
      "var(--rw-color-chart-5)",
      "var(--rw-color-chart-2)",
    ]);
  });
});

describe("ChartLegend", () => {
  it("lists the series", () => {
    render(<ChartLegend series={series} />);
    expect(screen.getAllByRole("listitem").map((i) => i.textContent)).toEqual([
      "Actual",
      "Forecast",
    ]);
  });
});
