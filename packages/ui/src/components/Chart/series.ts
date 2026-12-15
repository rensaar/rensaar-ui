/** One place along the chart: `{ month: "Jan", actual: 6480 }`. */
export type ChartRow = Record<string, string | number | null | undefined>;

export interface ChartSeries {
  /** The key of its number in each row of `data`. */
  key: string;
  /** Its name in the legend and the hint: "Actual". */
  label: string;
  /** A forecast or a target: slate, and outlined or dashed. */
  forecast?: boolean;
}

export interface StyledSeries extends ChartSeries {
  color: string;
}

const COLORS = [
  "var(--rw-color-chart-1)",
  "var(--rw-color-chart-2)",
  "var(--rw-color-chart-3)",
  "var(--rw-color-chart-4)",
] as const;

/** The colour of forecasts, targets and "Other". */
export const SLATE = "var(--rw-color-chart-5)";

/** The colour of the series or part in this place, from 0. */
export const colorAt = (index: number): string => COLORS[index] ?? SLATE;

/**
 * Each series with its colour, in order. There are four: any more share slate,
 * so add those up as one "Other".
 */
export function styledSeries(series: ChartSeries[]): StyledSeries[] {
  let next = 0;
  return series.map((s) => ({
    ...s,
    color: s.forecast ? SLATE : colorAt(next++),
  }));
}

const digits = new Intl.NumberFormat("en-IN");
const short = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Grouped digits: `1,24,380`. */
export const defaultFormat = (value: number): string => digits.format(value);

/** Shortened for an axis: `2.5k`. */
export const defaultTick = (value: number): string =>
  short.format(value).toLowerCase();
