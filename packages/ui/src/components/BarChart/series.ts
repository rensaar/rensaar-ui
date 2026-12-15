export interface ChartSeries {
  /** The key of its number in each row of `data`. */
  key: string;
  /** Its name in the legend and the hint: "Actual". */
  label: string;
  /**
   * A forecast or a target: slate and outlined. It takes the first series'
   * place where that has no bar, and stands beside it if a row has both.
   */
  forecast?: boolean;
}

const COLORS = [
  "var(--rw-color-chart-1)",
  "var(--rw-color-chart-2)",
  "var(--rw-color-chart-3)",
  "var(--rw-color-chart-4)",
];
const FORECAST = "var(--rw-color-chart-5)";

/**
 * Each series with its colour, in order. There are four: any more share slate,
 * so add those up as one "Other".
 */
export function styledSeries(
  series: ChartSeries[],
): (ChartSeries & { color: string })[] {
  let next = 0;
  return series.map((s) => ({
    ...s,
    color: s.forecast ? FORECAST : (COLORS[next++] ?? FORECAST),
  }));
}
