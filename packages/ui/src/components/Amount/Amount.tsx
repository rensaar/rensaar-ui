import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { type FormatAmountOptions, formatAmount } from "../../lib/format.ts";

export interface AmountProps
  extends
    Omit<ComponentPropsWithRef<"data">, "value" | "children">,
    FormatAmountOptions {
  /** The amount in rupees. */
  value: number;
  /** Set it in `data-strong` for totals. */
  strong?: boolean;
}

/**
 * An amount as the design system writes it: `₹ 4,82,500`, Indian grouping,
 * in Barlow Semi Condensed with tabular numerals. Barlow has no ₹, so the
 * font stack sets the sign in Hind. The machine-readable value rides along
 * in a `<data>` element.
 */
export function Amount({
  value,
  fractionDigits,
  symbol,
  strong = false,
  className,
  ...props
}: AmountProps) {
  return (
    <data
      value={String(value)}
      className={cn(
        "font-dense whitespace-nowrap tabular-nums",
        strong ? "text-data-strong" : "text-data",
        className,
      )}
      {...props}
    >
      {formatAmount(value, { fractionDigits, symbol })}
    </data>
  );
}
