// Writes the pinned design system's token list in the W3C Design Tokens
// format. Only names and rules live here: every value comes from the bundle.
import type { Bundle, BundleList, BundleToken } from "./reference.ts";

type Json = Record<string, unknown>;

/** Which tier each of the bundle's lists belongs to. Colours are split below. */
const TIER_OF = {
  typography: "primitive",
  spacing: "primitive",
  radius: "primitive",
  duration: "primitive",
  easing: "primitive",
  zIndex: "primitive",
  breakpoint: "primitive",
  size: "semantic",
  layout: "semantic",
  shadow: "semantic",
  component: "component",
  effect: "component",
} as const;
/** The lists that aren't tokens, or are read on their own. */
const OTHER = new Set(["name", "version", "color", "type"]);

const round = (n: number, digits: number): number => Number(n.toFixed(digits));

const px = (value: string): { value: number; unit: "px" } => {
  const m = /^(-?[\d.]+)(?:px)?$/.exec(value);
  if (!m || (!value.endsWith("px") && Number(m[1]) !== 0))
    throw new Error(`"${value}" is not a length in px`);
  return { value: Number(m[1]), unit: "px" };
};

function color(value: string): Json {
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(value);
  if (!rgba && !/^#[0-9a-f]{6}$/.test(value))
    throw new Error(`"${value}" is not a colour this can read`);
  const rgb = rgba
    ? [1, 2, 3].map((i) => Number(rgba[i]))
    : [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  return {
    colorSpace: "srgb",
    components: rgb.map((v) => round(v / 255, 4)),
    ...(rgba ? { alpha: Number(rgba[4]) } : {}),
    hex: `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`,
  };
}

function shadow(value: string): Json[] {
  return value.split(/,\s*(?![^(]*\))/).map((layer) => {
    const m = /^(inset )?(.+?) (#\w+|rgba\(.+\))$/.exec(layer);
    const lengths = m?.[2]?.split(" ") ?? [];
    if (!m || lengths.length < 3 || lengths.length > 4)
      throw new Error(`"${layer}" is not a shadow this can read`);
    const [x = "", y = "", blur = "", spread = "0"] = lengths;
    return {
      color: color(m[3] ?? ""),
      offsetX: px(x),
      offsetY: px(y),
      blur: px(blur),
      spread: px(spread),
      ...(m[1] ? { inset: true } : {}),
    };
  });
}

/**
 * CSS that isn't one value: a grid template or a dash pattern. The format has
 * no type for it, so it is kept as written.
 */
const cssText = (value: string): string | undefined =>
  /\bminmax\(|^[\d.]+ [\d.]+$/.test(value) ? value : undefined;

/** The type, value and unit of one CSS value. */
function typed(
  family: string,
  name: string,
  value: string,
): { $type: string; $value: unknown; unit?: string } {
  if (family === "color") return { $type: "color", $value: color(value) };
  if (family === "shadow") return { $type: "shadow", $value: shadow(value) };
  const text = cssText(value);
  if (text !== undefined) return { $type: "css", $value: text };
  const curve = /^cubic-bezier\((.+)\)$/.exec(value)?.[1];
  if (curve)
    return { $type: "cubicBezier", $value: curve.split(",").map(Number) };
  const m = /^(-?[\d.]+)(px|ms|em|ch|%|deg)?$/.exec(value);
  if (!m) throw new Error(`${name}: can't read "${value}"`);
  const number = Number(m[1]);
  switch (m[2]) {
    case "px":
      return { $type: "dimension", $value: { value: number, unit: "px" } };
    case "ms":
      return { $type: "duration", $value: { value: number, unit: "ms" } };
    case undefined:
      return {
        $type: name.startsWith("font-weight-") ? "fontWeight" : "number",
        $value: number,
      };
    default:
      return { $type: "number", $value: number, unit: m[2] };
  }
}

export function toDtcg(bundle: Bundle): Json {
  const ramps = new Map(
    bundle.color.tokens
      .filter((t) => !t.name.startsWith("color-"))
      .map((t) => [t.name, t]),
  );

  // Where each token lives in the token file, for the design system's
  // "{other-token}" aliases.
  const lists: [string, BundleToken[]][] = [
    ["color", bundle.color.tokens],
    ...Object.entries(bundle)
      .filter(([family]) => !OTHER.has(family) && family in TIER_OF)
      .map(([family, v]): [string, BundleToken[]] => [
        family,
        (v as BundleList).tokens,
      ]),
  ];
  const where = new Map(
    lists.flatMap(([family, tokens]) =>
      tokens.map((t) => {
        const tier = ramps.has(t.name)
          ? "primitive"
          : family === "color"
            ? "semantic"
            : TIER_OF[family as keyof typeof TIER_OF];
        return [t.name, { path: `${tier}.${family}.${t.name}`, family, t }];
      }),
    ),
  );
  const valueOf = (t: BundleToken, theme: "light" | "dark"): string =>
    typeof t.value === "string" ? t.value : t.value[theme];
  const ALIAS = /^\{([^{}]+)\}$/;

  /** The type of an alias: its target's, followed to a value. */
  const aliasType = (
    family: string,
    name: string,
    theme: "light" | "dark",
    seen: string[],
  ): string => {
    const target = where.get(name);
    if (!target) throw new Error(`{${name}} is not a token`);
    if (target.family !== family)
      throw new Error(`{${name}} is not a ${family} token`);
    if (seen.includes(name))
      throw new Error(`a loop of aliases: ${[...seen, name].join(" → ")}`);
    const value = valueOf(target.t, theme);
    const next = ALIAS.exec(value)?.[1];
    return next === undefined
      ? typed(family, name, value).$type
      : aliasType(family, next, theme, [...seen, name]);
  };

  const token = (family: string, t: BundleToken): Json => {
    const side = (theme: "light" | "dark") => {
      const value = valueOf(t, theme);
      const alias = ALIAS.exec(value)?.[1];
      if (alias !== undefined) {
        if (t.ref?.[theme] !== undefined)
          throw new Error(`${t.name} is both an alias and a ramp step`);
        return {
          $type: aliasType(family, alias, theme, [t.name]),
          $value: `{${where.get(alias)?.path ?? ""}}`,
        };
      }
      const result = typed(family, t.name, value);
      const step = t.ref?.[theme];
      if (step === undefined) return result;
      const target = ramps.get(step);
      if (target?.value !== value)
        throw new Error(
          `${t.name} says its ${theme} value is ${step}, but ${value} is not ${target ? JSON.stringify(target.value) : "a ramp step"}`,
        );
      return { ...result, $value: `{primitive.color.${step}}` };
    };
    const { unit, ...light } = side("light");
    const extensions: Json = {
      ...(unit ? { "com.rensaar.unit": unit } : {}),
      ...(typeof t.value === "string"
        ? {}
        : { "com.rensaar.mode": { dark: side("dark").$value } }),
    };
    return {
      ...light,
      ...(t.usage ? { $description: t.usage } : {}),
      ...(Object.keys(extensions).length > 0
        ? { $extensions: extensions }
        : {}),
    };
  };
  const list = (family: string, { note, tokens }: BundleList): Json => ({
    ...(note ? { $description: note } : {}),
    ...Object.fromEntries(tokens.map((t) => [t.name, token(family, t)])),
  });

  const tiers: Record<"primitive" | "semantic" | "component", Json> = {
    primitive: {
      color: list("color", {
        note: "Ramps. Semantic colours point at these; components and apps never use them directly.",
        tokens: [...ramps.values()],
      }),
    },
    semantic: {
      color: list("color", {
        ...(bundle.color.note ? { note: bundle.color.note } : {}),
        tokens: bundle.color.tokens.filter((t) => !ramps.has(t.name)),
      }),
    },
    component: {},
  };
  for (const [family, value] of Object.entries(bundle)) {
    if (OTHER.has(family)) continue;
    if (!(family in TIER_OF))
      throw new Error(
        `the design system has a new list, "${family}": give it a tier in dtcg.ts`,
      );
    tiers[TIER_OF[family as keyof typeof TIER_OF]][family] = list(
      family,
      value as BundleList,
    );
  }

  tiers.primitive.fontFamily = {
    $extensions: { "com.rensaar.faces": bundle.type.fonts },
    ...Object.fromEntries(
      Object.entries(bundle.type.families).map(([name, stack]) => [
        `font-${name}`,
        {
          $type: "fontFamily",
          $value: stack.split(",").map((f) => f.trim().replaceAll('"', "")),
        },
      ]),
    ),
  };
  tiers.semantic.text = {
    $description:
      "Text styles. A line height here is a ratio and tracking is a length; the generator turns them back into px and em.",
    ...Object.fromEntries(
      bundle.type.groups.map((group) => [
        group.name
          .toLowerCase()
          .replace(/[^a-z]+/g, "-")
          .replace(/-$/, ""),
        {
          $description: group.name,
          ...Object.fromEntries(
            group.styles.map((s) => {
              const size = px(s.fontSize).value;
              const tracking = /^(-?[\d.]+)em$/.exec(s.letterSpacing ?? "0em");
              if (!tracking)
                throw new Error(`${s.name}: letter spacing must be in em`);
              return [
                s.name,
                {
                  $type: "typography",
                  $value: {
                    fontFamily: `{primitive.fontFamily.font-${group.family}}`,
                    fontSize: px(s.fontSize),
                    fontWeight: s.fontWeight,
                    letterSpacing: {
                      value: round(Number(tracking[1]) * size, 4),
                      unit: "px",
                    },
                    lineHeight: round(px(s.lineHeight).value / size, 6),
                  },
                  ...(s.usage ? { $description: s.usage } : {}),
                  ...(s.sample
                    ? { $extensions: { "com.rensaar.sample": s.sample } }
                    : {}),
                },
              ];
            }),
          ),
        },
      ]),
    ),
  };

  return {
    $description: `${bundle.name} ${bundle.version} in the W3C Design Tokens format. GENERATED from design/web-ds/tokens.json by \`pnpm tokens\`. Do not edit.`,
    $extensions: {
      "com.rensaar.design-system": {
        name: bundle.name,
        version: bundle.version,
      },
    },
    ...tiers,
  };
}
