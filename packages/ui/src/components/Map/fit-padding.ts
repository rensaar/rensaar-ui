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
 * now: the legend opens and folds, and a phone's sheet moves. Where the
 * controls leave next to nothing, the shapes go under them instead.
 */
export function fitPadding(root: Element, t: MapTokens): FitPadding {
  const gap = t.number("space-4");
  const least = t.number("space-12");
  const box = root.getBoundingClientRect();
  const parts = (name: string) =>
    [...root.querySelectorAll(`[data-chrome="${name}"]`)].map((el) =>
      el.getBoundingClientRect(),
    );
  const top =
    Math.max(0, ...parts("top").map((el) => el.bottom - box.top)) + gap;
  const bottom =
    Math.max(0, ...parts("bottom").map((el) => box.bottom - el.top)) + gap;
  const legend = root.querySelector("[data-legend-list]");
  const left = Math.max(gap, legend?.getBoundingClientRect().width ?? 0);
  const tall = box.height - top - bottom >= least;
  const wide = box.width - left - gap >= least;
  return {
    top: tall ? top : gap,
    bottom: tall ? bottom : gap,
    left: wide ? left : gap,
    right: gap,
  };
}
