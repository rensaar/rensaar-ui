import { cn } from "../../lib/cn.ts";

/** The small square that says which colour is which. */
export function ChartSwatch({
  color,
  outlined = false,
  className,
}: {
  color: string;
  /** For a forecast drawn as an outlined bar. */
  outlined?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-legend-swatch shrink-0 rounded-xs",
        outlined && "border",
        className,
      )}
      style={outlined ? { borderColor: color } : { backgroundColor: color }}
    />
  );
}
