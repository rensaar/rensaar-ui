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

const SIZE_UNITS = ["KB", "MB", "GB", "TB"] as const;

/**
 * A file size as people read it: "820 KB", "4.2 MB", "62 MB". Decimal units
 * (1 MB = 1,000,000 bytes), one decimal below 10 and none from 10 up.
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes)) {
    throw new RangeError(`Not a file size: ${String(bytes)}`);
  }
  let value = Math.max(0, bytes);
  let unit = "B";
  for (const next of SIZE_UNITS) {
    // Round first, so 999,999 bytes reads "1 MB", not "1000 KB".
    const digits = value >= 10 ? 0 : 1;
    if (unit !== "B" && Number(value.toFixed(digits)) < 1000) break;
    if (unit === "B" && value < 1000) break;
    value /= 1000;
    unit = next;
  }
  const digits = unit === "B" || value >= 9.95 ? 0 : 1;
  return `${value.toFixed(digits)} ${unit}`;
}

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});
const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

/**
 * The day something happened, for a heading in an activity list: "Today",
 * "Yesterday", then "12 Dec 2026". It uses the time zone of the machine it runs
 * on, so call it in the browser.
 */
export function formatActivityDay(date: Date, now = new Date()): string {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === now.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return `${dayMonth.format(date)} ${String(date.getFullYear())}`;
}

/** Only the time something happened, "11:20", for an event under its day's heading. */
export function formatActivityClock(date: Date): string {
  return clock.format(date);
}

/**
 * When something happened, for an activity list: "Today, 11:20", then
 * "14 Dec, 17:03", with the year when it isn't this one. It uses the time zone of
 * the machine it runs on, so call it in the browser, not while rendering on a
 * server.
 */
export function formatActivityTime(date: Date, now = new Date()): string {
  const time = clock.format(date);
  if (date.toDateString() === now.toDateString()) return `Today, ${time}`;
  const sameYear = date.getFullYear() === now.getFullYear();
  const day = dayMonth.format(date);
  return `${sameYear ? day : `${day} ${String(date.getFullYear())}`}, ${time}`;
}
