// WCAG 2 contrast for the Rensaar Design System: a port of the plugin's
// scripts/check_contrast.py (rensaar-design-system 1.2.0), with the pairs the
// components use. Text needs 4.5:1; control edges, focus rings and icons 3:1.
import type { Model, Theme } from "./model.ts";
import { THEMES } from "./model.ts";

export interface Pair {
  fg: string;
  bg: string;
  min: 4.5 | 3;
  what: string;
}

const statusPairs = (n: "error" | "warning" | "success"): Pair[] => [
  {
    fg: `color-${n}`,
    bg: "color-bg",
    min: 4.5,
    what: `${n} text and icons on the ground`,
  },
  {
    fg: `color-${n}`,
    bg: "color-surface",
    min: 4.5,
    what: `${n} text on an input`,
  },
  {
    fg: `color-${n}`,
    bg: `color-${n}-100`,
    min: 4.5,
    what: `${n} alert title on its tint`,
  },
  {
    fg: `color-${n}-800`,
    bg: `color-${n}-100`,
    min: 4.5,
    what: `${n} status tag`,
  },
  {
    fg: "color-text",
    bg: `color-${n}-100`,
    min: 4.5,
    what: `alert body on the ${n} tint`,
  },
  { fg: `color-${n}`, bg: "color-bg", min: 3, what: `${n} field edge` },
];

export const PAIRS: readonly Pair[] = [
  // Design system 1.3: the corner marks are held to the text threshold.
  {
    fg: "color-blueprint-mark",
    bg: "color-bg",
    min: 4.5,
    what: "blueprint corner marks on the ground",
  },
  // From check_contrast.py
  {
    fg: "color-text",
    bg: "color-bg",
    min: 4.5,
    what: "body text on the ground",
  },
  { fg: "color-text", bg: "color-surface", min: 4.5, what: "text in inputs" },
  {
    fg: "color-text-muted",
    bg: "color-bg",
    min: 4.5,
    what: "captions, meta, table headers",
  },
  {
    fg: "color-text-muted",
    bg: "color-surface",
    min: 4.5,
    what: "muted text in inputs",
  },
  {
    fg: "color-accent",
    bg: "color-bg",
    min: 4.5,
    what: "links, kickers, ghost buttons, outline tags",
  },
  {
    fg: "color-accent",
    bg: "color-surface",
    min: 4.5,
    what: "accent text on surface",
  },
  {
    fg: "color-accent",
    bg: "color-accent-100",
    min: 4.5,
    what: "ghost button on its hover fill",
  },
  {
    fg: "color-bg",
    bg: "color-accent",
    min: 4.5,
    what: "primary button label",
  },
  {
    fg: "color-bg",
    bg: "color-accent-700",
    min: 4.5,
    what: "primary button label, hover",
  },
  {
    fg: "color-bg",
    bg: "color-accent-800",
    min: 4.5,
    what: "primary button label, pressed",
  },
  {
    fg: "color-accent-800",
    bg: "color-accent-100",
    min: 4.5,
    what: "accent tag",
  },
  {
    fg: "color-neutral-800",
    bg: "color-neutral-100",
    min: 4.5,
    what: "neutral tag",
  },
  {
    fg: "color-accent-700",
    bg: "color-accent-100",
    min: 4.5,
    what: "pressed ghost button, highlighted menu item",
  },
  {
    fg: "color-border-control",
    bg: "color-bg",
    min: 3,
    what: "control edge on the ground",
  },
  {
    fg: "color-border-control",
    bg: "color-surface",
    min: 3,
    what: "control edge on surface",
  },
  { fg: "color-accent", bg: "color-bg", min: 3, what: "focus ring" },
  ...statusPairs("error"),
  ...statusPairs("warning"),
  ...statusPairs("success"),
  { fg: "color-bg", bg: "color-error", min: 4.5, what: "danger button label" },
  {
    fg: "color-bg",
    bg: "color-error-700",
    min: 4.5,
    what: "danger button label, hover",
  },
  {
    fg: "color-bg",
    bg: "color-error-800",
    min: 4.5,
    what: "danger button label, pressed",
  },
  {
    fg: "color-error-800",
    bg: "color-error-100",
    min: 4.5,
    what: "destructive menu item, highlighted",
  },
  { fg: "color-bg", bg: "color-text", min: 4.5, what: "tooltip" },
  {
    fg: "color-bg",
    bg: "color-accent-900",
    min: 4.5,
    what: "bulk-action bar text, buttons and focus ring",
  },
  {
    fg: "color-text",
    bg: "color-accent-100",
    min: 4.5,
    what: "selected table row",
  },
  {
    fg: "color-border-control",
    bg: "color-accent-100",
    min: 3,
    what: "row checkbox edge on a selected row",
  },
  {
    fg: "color-accent",
    bg: "color-accent-100",
    min: 3,
    what: "drop-zone frame and marks while dragging over",
  },
  // Components in this library beyond the plugin's list
  {
    fg: "color-text-muted",
    bg: "color-accent-100",
    min: 4.5,
    what: "muted text on a highlighted row",
  },
  {
    fg: "color-accent",
    bg: "color-surface",
    min: 3,
    what: "focus ring on an input",
  },
  {
    fg: "color-error",
    bg: "color-surface",
    min: 3,
    what: "error edge on an input",
  },
];

type Rgb = readonly [number, number, number];

/** #rgb, #rrggbb, or rgb()/rgba() with plain numbers: channels 0-255 and alpha. */
function parse(colour: string): { rgb: Rgb; alpha: number } {
  const fn =
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(
      colour.trim(),
    );
  if (fn) {
    const [, r, g, b, a] = fn;
    return {
      rgb: [Number(r), Number(g), Number(b)],
      alpha: a === undefined ? 1 : Number(a),
    };
  }
  let h = colour.replace("#", "");
  if (h.length === 3 || h.length === 4)
    h = h.slice(0, 3).replace(/[0-9a-f]/gi, "$&$&");
  if (!/^[0-9a-f]{6}/i.test(h)) throw new Error(`not a colour: ${colour}`);
  const c = (i: number): number => parseInt(h.slice(i, i + 2), 16);
  return { rgb: [c(0), c(2), c(4)], alpha: 1 };
}

function luminance([r, g, b]: Rgb): number {
  const channel = (v: number): number => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * WCAG ratio of fg on bg. A translucent fg (rgba) is first composited over
 * the opaque bg and rounded to whole channels, as the browser paints it.
 */
export function ratio(fg: string, bg: string): number {
  const back = parse(bg);
  if (back.alpha !== 1) throw new Error(`background must be opaque: ${bg}`);
  const front = parse(fg);
  const painted = front.rgb.map((v, i) =>
    Math.round(v * front.alpha + (back.rgb[i] ?? 0) * (1 - front.alpha)),
  ) as unknown as Rgb;
  const a = luminance(painted);
  const b = luminance(back.rgb);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export interface Result extends Pair {
  theme: Theme;
  fgValue: string;
  bgValue: string;
  ratio: number;
  pass: boolean;
}

export function checkAll(m: Model, pairs: readonly Pair[] = PAIRS): Result[] {
  return THEMES.flatMap((theme) =>
    pairs.map((p) => {
      const fgValue = m.colorValue(p.fg, theme);
      const bgValue = m.colorValue(p.bg, theme);
      const r = ratio(fgValue, bgValue);
      return { ...p, theme, fgValue, bgValue, ratio: r, pass: r >= p.min };
    }),
  );
}
