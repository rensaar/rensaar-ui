/** Indian digit grouping (4,82,500), shared so the formatter is built once. */
const grouping = new Map<number, Intl.NumberFormat>();

function formatter(fractionDigits: number): Intl.NumberFormat {
  let f = grouping.get(fractionDigits);
  if (!f) {
    f = new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    grouping.set(fractionDigits, f);
  }
  return f;
}

export interface FormatAmountOptions {
  /** Decimal places. Default 0, as the design system writes ₹ 4,82,500. */
  fractionDigits?: number;
  /** Prefix the rupee sign and a space. Default true. */
  symbol?: boolean;
}

/**
 * An amount in the design system's form: `₹ 4,82,500`. Indian grouping
 * (lakh, crore), a space after ₹, and a true minus sign for negatives
 * (`−₹ 1,250`). The ₹ is set in Hind by the font stack.
 */
export function formatAmount(
  value: number,
  { fractionDigits = 0, symbol = true }: FormatAmountOptions = {},
): string {
  if (!Number.isFinite(value))
    throw new RangeError(`not a finite amount: ${String(value)}`);
  const digits = formatter(fractionDigits).format(Math.abs(value));
  const body = symbol ? `₹ ${digits}` : digits;
  const isNegative = value < 0 && Number(digits.replace(/,/g, "")) !== 0;
  return isNegative ? `−${body}` : body;
}
