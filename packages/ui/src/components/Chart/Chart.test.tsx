import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BarChart } from "../BarChart/BarChart.tsx";
import { DonutChart } from "../DonutChart/DonutChart.tsx";
import { LineChart } from "../LineChart/LineChart.tsx";
import { StackedBarChart } from "../StackedBarChart/StackedBarChart.tsx";
import { ChartHint } from "./ChartHint.tsx";
import { ChartLegend } from "./ChartLegend.tsx";
import { ChartEmpty, ChartError, ChartLoading } from "./ChartStates.tsx";
import { styledSeries } from "./series.ts";

const series = [
  { key: "actual", label: "Actual" },
  { key: "forecast", label: "Forecast", forecast: true },
];
const data = [
  { month: "Nov", actual: 124380 },
  { month: "Dec", forecast: 5970 },
];
const axis = {
  "aria-label": "Energy yield, MWh per month",
  data,
  category: "month",
  categoryLabel: "Month",
  series,
};

describe.each([
  ["BarChart", BarChart],
  ["LineChart", LineChart],
  ["StackedBarChart", StackedBarChart],
])("%s", (_, Chart) => {
  it("gives its numbers as a table, switched off or not", () => {
    render(<Chart {...axis} hiddenSeries={["forecast"]} />);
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

  it("is one tab stop that says how to use it", () => {
    render(<Chart {...axis} />);
    const plot = screen.getByRole("application", {
      name: "Energy yield, MWh per month. Use the arrow keys to move along it.",
    });
    expect(plot).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});

describe("styledSeries", () => {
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
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("switches a series off and on", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ChartLegend series={series} onHiddenSeriesChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Actual" }));
    expect(onChange).toHaveBeenLastCalledWith(["actual"]);
    rerender(
      <ChartLegend
        series={series}
        hiddenSeries={["actual"]}
        onHiddenSeriesChange={onChange}
      />,
    );
    const off = screen.getByRole("button", { name: "Actual" });
    expect(off).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(off);
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("keeps the last one on", () => {
    const onChange = vi.fn();
    render(
      <ChartLegend
        series={series}
        hiddenSeries={["actual"]}
        onHiddenSeriesChange={onChange}
      />,
    );
    const last = screen.getByRole("button", { name: "Forecast" });
    expect(last).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(last);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("ChartHint", () => {
  const rows = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      label: `Block ${String(i + 1)}`,
      value: "1 GWh",
      color: "var(--rw-color-chart-1)",
    }));
  it("shows six rows at most", () => {
    const { rerender } = render(<ChartHint title="Oct" rows={rows(6)} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    rerender(<ChartHint title="Oct" rows={rows(8)} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(6);
    expect(items.at(-1)).toHaveTextContent("+3 more");
  });

  it("colours a comparison by whether it is good", () => {
    render(
      <ChartHint
        title="Oct"
        rows={rows(1)}
        comparison={{ direction: "up", label: "4% over budget", good: false }}
      />,
    );
    expect(screen.getByText(/4% over budget/)).toHaveClass("text-danger-text");
  });
});

describe("DonutChart", () => {
  const parts = [
    { label: "Cables", value: 10 },
    { label: "Other", value: 50, other: true },
    { label: "Modules", value: 40 },
  ];
  it("lists its parts largest first, with Other last", () => {
    render(
      <DonutChart aria-label="Cost" data={parts} totalLabel="Total capex" />,
    );
    expect(screen.getAllByRole("listitem").map((i) => i.textContent)).toEqual([
      "Modules 40 40%",
      "Cables 10 10%",
      "Other 50 50%",
    ]);
    expect(screen.getByText("Total capex: 100")).toBeInTheDocument();
  });

  it("moves between parts with the keys, and Escape puts the hint away", () => {
    render(
      <DonutChart aria-label="Cost" data={parts} totalLabel="Total capex" />,
    );
    const plot = screen.getByRole("application");
    const status = screen.getByRole("status");
    fireEvent.keyDown(plot, { key: "End" });
    expect(status).toHaveTextContent("Other");
    fireEvent.keyDown(plot, { key: "Home" });
    expect(status).toHaveTextContent("Modules");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(status).toHaveTextContent("Cables");
    fireEvent.keyDown(plot, { key: "Escape" });
    expect(status).toBeEmptyDOMElement();
  });

  it("draws nothing for a total of zero", () => {
    render(
      <DonutChart
        aria-label="Cost"
        data={[{ label: "Modules", value: 0 }]}
        totalLabel="Total"
      />,
    );
    expect(screen.getByRole("listitem")).toHaveTextContent("Modules 0 0%");
  });
});

describe("the states", () => {
  it("say what is going on", () => {
    const onRetry = vi.fn();
    const { rerender, container } = render(<ChartLoading />);
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading chart")).toBeInTheDocument();
    rerender(<ChartEmpty title="No yield data yet" />);
    expect(screen.getByText("No yield data yet")).toBeInTheDocument();
    rerender(<ChartError onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
