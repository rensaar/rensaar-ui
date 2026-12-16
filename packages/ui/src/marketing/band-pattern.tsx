// Internal: not exported from the package entry.
import { cn } from "../lib/cn.ts";

/**
 * The pattern behind a dark band's content: none, a line grid or dots, faded
 * from the top centre.
 */
export type BandPattern = "none" | "grid" | "dots";

const PATTERNS: Record<Exclude<BandPattern, "none">, string> = {
  grid: "band-pattern-grid",
  dots: "band-pattern-dots",
};

/** The pattern layer, under the content and over the glow. */
export function BandPatternLayer({ pattern }: { pattern: BandPattern }) {
  if (pattern === "none") return null;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 fade-mask",
        PATTERNS[pattern],
      )}
    />
  );
}
