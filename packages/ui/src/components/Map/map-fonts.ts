import type { MapTokens } from "./map-tokens.ts";

/**
 * The page's own fonts. MapLibre takes the weight from the first name, which
 * is no font we load, and draws with the next one that is (ADR 0023).
 */
const FAMILIES = ["Inter Variable", "Hind"];
export const MAP_FONT = ["Inter Semibold", ...FAMILIES, "sans-serif"];

const UNIT = "px";
const cssFont = (size: number) =>
  [
    `600 ${size.toString()}${UNIT}`,
    [...FAMILIES.map((f) => `"${f}"`), "sans-serif"].join(", "),
  ].join(" ");

/** MapLibre draws each letter once, this many pixels high, and scales it. */
const DRAWN = 48;
/** Letters and figures such as a shape's name has. */
const SAMPLE = "Polygon 0412 Boundary 3";

/** Load what the labels need. A letter drawn before its font stays wrong. */
export async function loadMapFonts(
  t: MapTokens,
  labels: readonly string[],
): Promise<void> {
  const letters = [...new Set(labels.join(""))].join("");
  await document.fonts.load(
    cssFont(t.number("font-size-xs")),
    SAMPLE + letters,
  );
}

/**
 * Inter sets large letters closer together. Drawn large and shown small they
 * would look cramped, so this is how much further apart to set them, in ems,
 * to match the page's own text.
 */
export function mapLetterSpacing(t: MapTokens): number {
  const px = t.number("font-size-xs");
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return 0;
  const widthAt = (at: number) => {
    ctx.font = cssFont(at);
    return ctx.measureText(SAMPLE).width / at;
  };
  return Math.max(0, (widthAt(px) - widthAt(DRAWN)) / SAMPLE.length);
}
