// WCAG 2 contrast for every pair the design system documents, in both themes.
// Text needs 4.5:1; focus rings, icons, chart series and the
// edges of checkboxes, radios and switches 3:1. Text fields rest on a softer
// edge, color-border-field, and are checked on hover and on focus (ADR 0015).
// Placeholder and disabled text are exempt (brand book, Colour).
import { type Model, type Theme, THEMES } from "./model.ts";

export interface Pair {
  fg: string;
  bg: string;
  min: 4.5 | 3;
  what: string;
  /**
   * What lies under a translucent bg: one opaque colour, or a stack painted
   * from the bottom up, the first opaque. Default color-surface.
   */
  over?: string | readonly string[];
  /**
   * Drawn around fg, on the map: a shape is seen if either of the two stands
   * out from the ground, so the better ratio counts.
   */
  casing?: string;
}

/**
 * Satellite imagery has no token, so the map is measured on the three grounds
 * the design system's MapStates card names.
 */
export const IMAGERY: Readonly<Record<string, string>> = {
  "imagery-trees": "#3b4a2f",
  "imagery-soil": "#8a7355",
  "imagery-sand": "#cbb892",
};
export const MAP_GROUNDS = [...Object.keys(IMAGERY), "color-map-ground"];

const PAGE = [
  "color-bg",
  "color-surface",
  "color-surface-raised",
  "color-surface-overlay",
];
/** Every ground the brand book lets text and controls sit on. */
export const GROUNDS = [...PAGE, "color-bg-subtle", "color-bg-muted"];

const on = (
  grounds: readonly string[],
  fgs: readonly string[],
  min: Pair["min"],
  what: string,
): Pair[] => fgs.flatMap((fg) => grounds.map((bg) => ({ fg, bg, min, what })));

export const PAIRS: readonly Pair[] = [
  ...on(
    GROUNDS,
    [
      "color-text",
      "color-text-strong",
      "color-text-muted",
      "color-brand-text",
      "color-danger",
    ],
    4.5,
    "text",
  ),
  // On tints and muted grounds, success and warning text use the -text tokens.
  ...on(
    PAGE,
    ["color-success", "color-warning"],
    4.5,
    "status text on the page or a surface",
  ),
  ...on(
    GROUNDS,
    ["color-success-text", "color-warning-text", "color-danger-text"],
    4.5,
    "status text on any ground",
  ),
  ...["success", "warning", "danger"].flatMap((s) =>
    on(
      [`color-${s}-subtle`],
      [`color-${s}-text`, "color-text", "color-text-strong"],
      4.5,
      `text on the ${s} tint`,
    ),
  ),
  ...on(
    ["color-danger-subtle"],
    ["color-danger"],
    4.5,
    "secondary danger button, hovered",
  ),
  ...on(
    ["color-brand-subtle", "color-brand-subtle-hover"],
    ["color-brand-text", "color-text", "color-text-strong"],
    4.5,
    "text on the brand tint",
  ),
  ...on(
    [
      "color-brand",
      "color-brand-hover",
      "color-brand-active",
      "color-danger-solid",
      "color-danger-solid-hover",
    ],
    ["color-text-on-brand"],
    4.5,
    "label on a solid button",
  ),
  ...on(
    ["color-warning-solid"],
    ["color-text-on-warning"],
    4.5,
    "label on solid warning",
  ),
  ...on(
    ["color-surface-inverse"],
    [
      "color-text-on-inverse",
      "color-text-on-inverse-muted",
      "color-brand-text-on-inverse",
    ],
    4.5,
    "text on the inverse surface",
  ),
  ...on(
    ["color-bg-inverse"],
    [
      "color-text-inverse",
      "color-text-inverse-muted",
      "color-brand-text-inverse",
    ],
    4.5,
    "text on the inverse band",
  ),
  ...["1", "2", "3", "4", "5"].flatMap((n) =>
    on(
      [`color-avatar-${n}`],
      [`color-avatar-${n}-text`],
      4.5,
      "avatar initials",
    ),
  ),
  ...on(
    GROUNDS,
    ["color-border-control"],
    3,
    "edge of a checkbox or radio, and of a field on hover",
  ),
  ...on(
    GROUNDS,
    ["color-focus-ring"],
    3,
    "focus ring, and edge of a focused field",
  ),
  ...on(
    ["color-surface-inverse"],
    ["color-focus-ring-on-inverse"],
    3,
    "focus ring on the inverse surface",
  ),
  ...on(
    ["color-bg-inverse"],
    ["color-focus-ring-on-band"],
    3,
    "focus ring on the inverse band",
  ),
  // A band's brightest point (CtaBand card): the brand glow's peak, under a
  // crossing of two grid lines or the centre of a dot. The teal glow has faded
  // out there, so it isn't counted.
  ...(
    [
      ["grid crossing", "color-pattern-line-on-inverse", 2],
      ["dot", "color-pattern-dot-on-inverse", 1],
    ] as const
  ).flatMap(([where, pattern, layers]) =>
    [
      ...on(
        [pattern],
        [
          "color-text-inverse",
          "color-text-inverse-muted",
          "color-brand-text-inverse",
        ],
        4.5,
        `text on the inverse band, at the glow's peak on a ${where}`,
      ),
      ...on(
        [pattern],
        ["color-focus-ring-on-band"],
        3,
        `focus ring on the inverse band, at the glow's peak on a ${where}`,
      ),
    ].map((p) => ({
      ...p,
      over: [
        "color-bg-inverse",
        "color-glow-brand-on-inverse",
        ...Array<string>(layers - 1).fill(pattern),
      ],
    })),
  ),
  ...on(
    [...GROUNDS, "color-canvas"],
    ["color-selection"],
    3,
    "selection outline on the canvas",
  ),
  ...on(
    ["color-selection-tag"],
    ["color-selection-tag-text"],
    4.5,
    "name tag of a selection on the canvas",
  ),
  ...on(GROUNDS, ["color-switch-track"], 3, "switch, off"),
  ...on(
    ["color-switch-track", "color-brand"],
    ["color-switch-thumb"],
    3,
    "switch thumb on its track",
  ),
  // On dark raised surfaces and overlays the brand fill itself is 2.7 to 2.9.
  // The brand book accepts that (Accessibility rules): the white label, tick or
  // thumb on it, checked above, identifies the control.
  ...on(
    ["color-bg", "color-surface"],
    ["color-brand"],
    3,
    "checked control, primary button",
  ),
  ...on(["color-surface"], ["color-danger"], 3, "edge of an invalid field"),
  ...on(
    GROUNDS,
    ["color-scrollbar-thumb", "color-scrollbar-thumb-hover"],
    3,
    "scrollbar thumb",
  ),
  ...on(GROUNDS, ["color-brand-mark"], 3, "sun mark"),
  ...on(
    ["color-bg-inverse"],
    ["color-brand-mark-inverse"],
    3,
    "sun mark on the inverse band",
  ),
  ...on(
    ["color-surface"],
    ["1", "2", "3", "4", "5"].map((n) => `color-chart-${n}`),
    3,
    "chart series",
  ),
  // The map. Every line, point and label has a casing around it. The overview's
  // hairlines have none: they are checked on the plain ground, and over imagery
  // they are the one exception the brand book makes (Maps over imagery).
  ...[
    "plot",
    "obstacle",
    "unmarked",
    "left-out",
    "selection",
    "defect",
    "removed",
    "previous",
    "link",
  ].flatMap((use) => [
    ...on(["color-map-casing"], [`color-map-${use}`], 3, "map line, casing"),
    ...on(MAP_GROUNDS, [`color-map-${use}`], 3, "map line").map((p) => ({
      ...p,
      casing: "color-map-casing",
    })),
  ]),
  ...on(["color-map-casing"], ["color-map-label"], 4.5, "map label"),
  ...on(["color-map-selection"], ["color-map-casing"], 4.5, "map name tag"),
  ...on(
    ["color-map-ground"],
    ["color-map-overview-plain"],
    3,
    "map overview on the plain ground",
  ),
  ...["", "-danger", "-success"].flatMap((tone) =>
    on([`color-map-marker${tone}`], ["color-map-label"], 3, "map marker glyph"),
  ),
  ...on(
    ["color-map-marker-warning"],
    ["color-map-marker-glyph-on-warning"],
    3,
    "map marker glyph",
  ),
  // A marker's white ring, inside its casing rim.
  ...on(MAP_GROUNDS, ["color-map-label"], 3, "map marker edge").map((p) => ({
    ...p,
    casing: "color-map-casing",
  })),
];

type Rgb = readonly [number, number, number];

function parse(colour: string): { rgb: Rgb; alpha: number } {
  const fn = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(colour);
  if (fn)
    return {
      rgb: [Number(fn[1]), Number(fn[2]), Number(fn[3])],
      alpha: Number(fn[4]),
    };
  if (!/^#[0-9a-f]{6}$/i.test(colour))
    throw new Error(`not a colour: ${colour}`);
  const c = (i: number): number => parseInt(colour.slice(i, i + 2), 16);
  return { rgb: [c(1), c(3), c(5)], alpha: 1 };
}

/** Paint a colour over an opaque one, as the browser does. */
function over(top: string, under: Rgb): Rgb {
  const { rgb, alpha } = parse(top);
  const mix = (i: 0 | 1 | 2) =>
    Math.round(rgb[i] * alpha + under[i] * (1 - alpha));
  return [mix(0), mix(1), mix(2)];
}

function luminance([r, g, b]: Rgb): number {
  const channel = (v: number): number => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * WCAG ratio of fg on bg; a translucent bg is painted over `under` first, an
 * opaque colour or a stack from the bottom up.
 */
export function ratio(
  fg: string,
  bg: string,
  under: string | readonly string[] = "#ffffff",
): number {
  const [base = "#ffffff", ...layers] =
    typeof under === "string" ? [under] : under;
  if (parse(base).alpha !== 1) throw new Error(`not opaque: ${base}`);
  const ground = layers.reduce(
    (rgb, layer) => over(layer, rgb),
    parse(base).rgb,
  );
  const back = over(bg, ground);
  const a = luminance(over(fg, back));
  const b = luminance(back);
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
  const value = (name: string, theme: Theme): string => {
    const imagery = IMAGERY[name];
    if (imagery !== undefined) return imagery;
    const t = m.byName.get(name);
    if (!t) throw new Error(`contrast pair names an unknown token: ${name}`);
    return t.value[theme];
  };
  return THEMES.flatMap((theme) =>
    pairs.map((p) => {
      const fgValue = value(p.fg, theme);
      const bgValue = value(p.bg, theme);
      const under = p.over ?? "color-surface";
      const ground =
        typeof under === "string"
          ? value(under, theme)
          : under.map((name) => value(name, theme));
      const r = Math.max(
        ratio(fgValue, bgValue, ground),
        ...(p.casing ? [ratio(value(p.casing, theme), bgValue, ground)] : []),
      );
      return { ...p, theme, fgValue, bgValue, ratio: r, pass: r >= p.min };
    }),
  );
}
