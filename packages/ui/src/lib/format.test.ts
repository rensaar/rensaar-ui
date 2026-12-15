import { describe, expect, it } from "vitest";
import {
  formatActivityDay,
  formatActivityTime,
  formatAmount,
  formatFileSize,
} from "./format.ts";

describe("formatAmount", () => {
  it("groups in lakhs and crores with ₹ and a space", () => {
    expect(formatAmount(482500)).toBe("₹ 4,82,500");
    expect(formatAmount(12345678)).toBe("₹ 1,23,45,678");
    expect(formatAmount(999)).toBe("₹ 999");
    expect(formatAmount(0)).toBe("₹ 0");
  });

  it("rounds to the requested decimals", () => {
    expect(formatAmount(1250.5, { fractionDigits: 2 })).toBe("₹ 1,250.50");
    expect(formatAmount(1250.5)).toBe("₹ 1,251");
  });

  it("uses a true minus sign, and none for a value that rounds to zero", () => {
    expect(formatAmount(-1250)).toBe("−₹ 1,250");
    expect(formatAmount(-0.2)).toBe("₹ 0");
  });

  it("can leave out the symbol", () => {
    expect(formatAmount(482500, { symbol: false })).toBe("4,82,500");
  });

  it("refuses NaN and infinities", () => {
    expect(() => formatAmount(Number.NaN)).toThrow(RangeError);
    expect(() => formatAmount(Infinity)).toThrow(RangeError);
  });
});

describe("formatFileSize", () => {
  it("uses decimal units, one decimal below 10 and none from 10 up", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(820_000)).toBe("820 KB");
    expect(formatFileSize(4_200_000)).toBe("4.2 MB");
    expect(formatFileSize(62_000_000)).toBe("62 MB");
    expect(formatFileSize(1_500_000_000)).toBe("1.5 GB");
  });

  it("rounds up into the next unit rather than showing 1000", () => {
    expect(formatFileSize(999_999)).toBe("1.0 MB");
    expect(formatFileSize(9_960_000)).toBe("10 MB");
  });

  it("refuses NaN and infinities", () => {
    expect(() => formatFileSize(Number.NaN)).toThrow(RangeError);
    expect(() => formatFileSize(Infinity)).toThrow(RangeError);
  });
});

describe("formatActivityTime", () => {
  const now = new Date(2026, 11, 15, 12, 0);
  it.each([
    [new Date(2026, 11, 15, 9, 5), "Today, 09:05"],
    [new Date(2026, 11, 14, 17, 3), "14 Dec, 17:03"],
    [new Date(2025, 11, 15, 17, 3), "15 Dec 2025, 17:03"],
  ])("%s reads %s", (date, expected) => {
    expect(formatActivityTime(date, now)).toBe(expected);
  });
});

describe("formatActivityDay", () => {
  // Just after midnight on the first of a month, where counting hours goes wrong.
  const now = new Date(2026, 11, 1, 0, 5);
  it.each([
    [new Date(2026, 11, 1, 0, 1), "Today"],
    [new Date(2026, 10, 30, 0, 1), "Yesterday"],
    [new Date(2026, 10, 29, 23, 59), "29 Nov 2026"],
  ])("%s reads %s", (date, expected) => {
    expect(formatActivityDay(date, now)).toBe(expected);
  });
});
