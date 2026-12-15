import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { type FormatAmountOptions, formatAmount } from "../../lib/format.ts";

export interface AmountProps
  extends
    Omit<ComponentPropsWithRef<"data">, "value" | "children">,
    FormatAmountOptions {
  /** The amount in rupees. */
  value: number;
  /** Semibold, for totals. */
  strong?: boolean;
}

/**
 * An amount in rupees: `₹ 4,82,500`, with Indian grouping and tabular
 * figures. It takes the size and colour of the text around it. The
 * machine-readable value rides along in a `<data>` element.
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
        "whitespace-nowrap tabular-nums",
        strong && "font-semibold text-strong",
        className,
      )}
      {...props}
    >
      {formatAmount(value, { fractionDigits, symbol })}
    </data>
  );
}
