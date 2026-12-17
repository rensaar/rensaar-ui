import type { color } from "@rensaar/tokens";

type MapColor = Extract<keyof (typeof color)["light"], `color-map-${string}`>;

/** The design system's values, as the browser has them on an element now. */
export interface MapTokens {
  color: (name: MapColor) => string;
  /** A length in px, a time in ms, or a plain number. */
  number: (name: string) => number;
  /** A `map-dash-*` token: lengths counted in line widths, as MapLibre does. */
  dash: (name: string) => number[];
}

/** Read from the page, so the map follows the theme around it. */
export function readMapTokens(element: Element): MapTokens {
  const style = getComputedStyle(element);
  const read = (name: string): string => {
    const value = style.getPropertyValue(`--rw-${name}`).trim();
    if (!value)
      throw new Error(
        `The map needs --rw-${name}: load @rensaar/tokens/tokens.css`,
      );
    return value;
  };
  return {
    color: read,
    number: (name) => Number.parseFloat(read(name)),
    dash: (name) => read(name).split(" ").map(Number),
  };
}
