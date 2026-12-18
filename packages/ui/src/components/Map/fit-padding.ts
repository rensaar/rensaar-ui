import type { MapTokens } from "./map-tokens.ts";

/** Space kept clear on each side of what the map shows whole, in pixels. */
export interface FitPadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Room for the shapes between the controls on the map, measured as they are
 * now: the legend opens and folds, a notice comes and goes, and a phone's sheet
 * moves. On a narrow map the controls at the bottom are small and in the
 * corners, so the shapes may go under them. Where the controls leave next to
 * nothing, the shapes go under them all. A selection never goes under the
 * zoom column or the Legend button, even on a narrow map.
 */
export function fitPadding(
  root: Element,
  t: MapTokens,
  narrow: boolean,
  selection = false,
): FitPadding {
  const gap = t.number("space-4");
  const side = narrow ? t.number("space-2") : gap;
  const least = t.number("space-12");
  const box = root.getBoundingClientRect();
  const parts = (name: string) =>
    [...root.querySelectorAll(`[data-chrome="${name}"]`)].map((el) =>
      el.getBoundingClientRect(),
    );
  const top =
    Math.max(0, ...parts("top").map((el) => el.bottom - box.top)) + side;
  const feet =
    narrow && !selection
      ? parts("attribution")
      : [...parts("bottom"), ...parts("attribution")];
  const bottom = Math.max(0, ...feet.map((el) => box.bottom - el.top)) + gap;
  const legend = narrow ? null : root.querySelector("[data-legend-list]");
  const left = Math.max(side, legend?.getBoundingClientRect().width ?? 0);
  const tall = box.height - top - bottom >= least;
  const wide = box.width - left - side >= least;
  return {
    top: tall ? top : side,
    bottom: tall ? bottom : side,
    left: wide ? left : side,
    right: side,
  };
}
