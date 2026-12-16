// Reads the design tokens (W3C format, written by dtcg.ts from the pinned
// design system) into the model every generator shares. Nothing here invents a
// value.
//
// Our conventions on top of the format (ADR 0011):
//   tiers      primitive → semantic → component, one group each
//   dark mode  $value is light; $extensions["com.rensaar.mode"].dark is dark
//   units      the format has px, rem, ms and s only, so em, ch, % and deg are
//              numbers with $extensions["com.rensaar.unit"]
//   css        a grid template or dash pattern, as CSS text
import { toDtcg } from "./dtcg.ts";
import { readBundle } from "./reference.ts";

export type Theme = "light" | "dark";
export const THEMES: readonly Theme[] = ["light", "dark"];
export type Tier = "primitive" | "semantic" | "component";
const TIERS: readonly Tier[] = ["primitive", "semantic", "component"];

const MODE = "com.rensaar.mode";
const UNIT = "com.rensaar.unit";
const SAMPLE = "com.rensaar.sample";
const FACES = "com.rensaar.faces";
const SYSTEM = "com.rensaar.design-system";

type Json = Record<string, unknown>;

interface RawToken {
  $type: string;
  $value: unknown;
  $description?: string;
  $extensions?: Json;
}

export interface Token {
  name: string;
  tier: Tier;
  family: string;
  description: string | undefined;
  /** True when light and dark are set separately. */
  themed: boolean;
  /** The literal CSS value per theme, aliases followed. */
  value: Record<Theme, string>;
  /** The token this one aliases, per theme. */
  alias: Record<Theme, string | undefined>;
}

export interface TextStyle {
  name: string;
  group: string;
  family: string;
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  /** In em; 0 for none. */
  tracking: number;
  description: string | undefined;
  sample: string | undefined;
}

export interface FontFace {
  family: string;
  file: string;
  weight: string;
  style: string;
  unicodeRange?: string;
}

export interface Model {
  system: { name: string; version: string };
  tokens: Token[];
  byName: Map<string, Token>;
  family: (family: string) => Token[];
  /** The note on a family, from the tier that declares it. */
  note: (family: string) => string | undefined;
  textStyles: TextStyle[];
  fontFaces: FontFace[];
}

const isObject = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isToken = (v: unknown): v is RawToken => isObject(v) && "$value" in v;
const REF = /^\{([^{}]+)\}$/;
const refOf = (v: unknown): string | undefined =>
  typeof v === "string" ? REF.exec(v)?.[1] : undefined;

const GENERIC =
  /^(system-ui|ui-monospace|sans-serif|serif|monospace|-apple-system|Menlo|Consolas)$/;

/** A DTCG value as CSS. */
function css(type: string, value: unknown, unit: string | undefined): string {
  switch (type) {
    case "color": {
      const c = value as { components: number[]; alpha?: number; hex: string };
      const rgb = [1, 3, 5].map((i) => parseInt(c.hex.slice(i, i + 2), 16));
      rgb.forEach((v, i) => {
        if (Math.abs(v / 255 - (c.components[i] ?? NaN)) > 0.001)
          throw new Error(`${c.hex}: hex and components disagree`);
      });
      return c.alpha === undefined
        ? c.hex
        : `rgba(${rgb.join(", ")}, ${String(c.alpha)})`;
    }
    case "dimension":
    case "duration": {
      const d = value as { value: number; unit: string };
      return d.value === 0 ? "0" : `${String(d.value)}${d.unit}`;
    }
    case "number":
    case "fontWeight":
      return value === 0 ? "0" : `${String(value)}${unit ?? ""}`;
    case "css":
      return value as string;
    case "cubicBezier":
      return `cubic-bezier(${(value as number[]).join(", ")})`;
    case "fontFamily":
      return (value as string[])
        .map((f) => (GENERIC.test(f) ? f : `"${f}"`))
        .join(", ");
    case "shadow":
      return (value as Json[])
        .map((s) => {
          const len = (k: string) => css("dimension", s[k], undefined);
          const spread = len("spread");
          return [
            s.inset === true ? "inset" : "",
            len("offsetX"),
            len("offsetY"),
            len("blur"),
            spread === "0" ? "" : spread,
            css("color", s.color, undefined),
          ]
            .filter(Boolean)
            .join(" ");
        })
        .join(", ");
    default:
      throw new Error(`unknown token type ${type}`);
  }
}

export function loadModel(source: Json = toDtcg(readBundle())): Model {
  const raw = new Map<string, { tier: Tier; family: string; t: RawToken }>();
  const notes = new Map<string, string>();
  const textStyles: TextStyle[] = [];
  const tiers = TIERS.map((tier) => [tier, source[tier] as Json] as const);

  for (const [tier, group] of tiers) {
    for (const [family, tokens] of Object.entries(group)) {
      if (family === "text" || !isObject(tokens)) continue;
      if (typeof tokens.$description === "string" && tier !== "primitive")
        notes.set(family, tokens.$description);
      else if (typeof tokens.$description === "string" && family !== "color")
        notes.set(family, tokens.$description);
      for (const [name, t] of Object.entries(tokens)) {
        if (!isToken(t)) continue;
        if (raw.has(name)) throw new Error(`two tokens are named ${name}`);
        raw.set(name, { tier, family, t });
      }
    }
  }

  const ORDER: Record<Tier, number> = {
    primitive: 0,
    semantic: 1,
    component: 2,
  };
  /**
   * Follow aliases to a literal. A token may point at its own tier or a lower
   * one, never a higher one, and never round a loop (ADR 0021).
   */
  const resolve = (
    type: string,
    v: unknown,
    theme: Theme,
    from: Tier,
    unit: string | undefined,
    seen: readonly string[],
  ): string => {
    const ref = refOf(v);
    if (ref === undefined) return css(type, v, unit);
    const name = ref.split(".").pop() ?? "";
    const target = raw.get(name);
    if (!target || ref !== `${target.tier}.${target.family}.${name}`)
      throw new Error(`{${ref}} is not a token`);
    if (ORDER[target.tier] > ORDER[from])
      throw new Error(`a ${from} token may not point up at {${ref}}`);
    if (seen.includes(name))
      throw new Error(`a loop of aliases: ${[...seen, name].join(" → ")}`);
    return resolve(
      target.t.$type,
      modeValue(target.t, theme),
      theme,
      target.tier,
      target.t.$extensions?.[UNIT] as string | undefined,
      [...seen, name],
    );
  };
  const modeValue = (t: RawToken, theme: Theme): unknown => {
    const mode = t.$extensions?.[MODE] as Json | undefined;
    return theme === "dark" && mode ? mode.dark : t.$value;
  };

  const tokens = [...raw].map(([name, { tier, family, t }]): Token => {
    const unit = t.$extensions?.[UNIT] as string | undefined;
    const value = (th: Theme) =>
      resolve(t.$type, modeValue(t, th), th, tier, unit, [name]);
    const alias = (th: Theme) => refOf(modeValue(t, th))?.split(".").pop();
    return {
      name,
      tier,
      family,
      description: t.$description,
      themed: t.$extensions?.[MODE] !== undefined,
      value: { light: value("light"), dark: value("dark") },
      alias: { light: alias("light"), dark: alias("dark") },
    };
  });

  const semantic = source.semantic as Json;
  for (const group of Object.values(semantic.text as Json)) {
    if (!isObject(group)) continue;
    for (const [name, t] of Object.entries(group)) {
      if (!isToken(t)) continue;
      const v = t.$value as {
        fontFamily: string;
        fontSize: { value: number };
        fontWeight: number;
        letterSpacing: { value: number };
        lineHeight: number;
      };
      const size = v.fontSize.value;
      const font = refOf(v.fontFamily)?.split(".").pop() ?? "";
      if (!raw.has(font)) throw new Error(`${name}: unknown font ${font}`);
      textStyles.push({
        name,
        group: group.$description as string,
        family: font.replace(/^font-/, ""),
        fontSize: size,
        lineHeight: Math.round(v.lineHeight * size),
        fontWeight: v.fontWeight,
        tracking: Number((v.letterSpacing.value / size).toFixed(4)),
        description: t.$description,
        sample: t.$extensions?.[SAMPLE] as string | undefined,
      });
    }
  }

  const primitive = source.primitive as Json;
  const fonts = (primitive.fontFamily as Json).$extensions as Json;
  return {
    system: (source.$extensions as Json)[SYSTEM] as Model["system"],
    tokens,
    byName: new Map(tokens.map((t) => [t.name, t])),
    family: (family) => tokens.filter((t) => t.family === family),
    note: (family) => notes.get(family),
    textStyles,
    fontFaces: fonts[FACES] as FontFace[],
  };
}
