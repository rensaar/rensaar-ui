// Reads the imported design system (src/source/tokens.json) into a typed
// model the generators share. Nothing here invents a value: every number,
// colour and stack comes from tokens.json.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const PACKAGE_ROOT = join(import.meta.dirname, "..");
export const SOURCE_DIR = join(PACKAGE_ROOT, "src", "source");

export type Theme = "light" | "dark";
export const THEMES: readonly Theme[] = ["light", "dark"];

type Themed = string | Record<Theme, string>;

interface RawToken {
  name: string;
  value: Themed;
  usage?: string;
}

interface RawTextStyle {
  name: string;
  fontSize: string;
  lineHeight: number;
  fontWeight: number;
  letterSpacing?: string;
}

export interface TokensJson {
  name: string;
  color: { themes: { id: Theme }[]; tokens: RawToken[] };
  type: {
    fonts: { family: string; file: string; weight: string; style: string }[];
    families: Record<"heading" | "body" | "dense" | "mono", string>;
    groups: { name: string; family: string; styles: RawTextStyle[] }[];
  };
  spacing: { tokens: RawToken[] };
  radius: { tokens: RawToken[] };
  blueprint: { tokens: RawToken[] };
  component: { tokens: RawToken[] };
  motion: { tokens: RawToken[] };
  shadow: { tokens: RawToken[] };
  fontWeight: { tokens: RawToken[] };
  breakpoint: { tokens: RawToken[] };
  layout: { tokens: RawToken[] };
}

export interface ImportInfo {
  pluginVersion: string;
  artifactVersion: string;
}

export interface TextStyle {
  name: string;
  family: keyof TokensJson["type"]["families"];
  fontSize: string;
  lineHeight: number;
  fontWeight: number;
  letterSpacing: string | undefined;
}

export interface FontFace {
  family: string;
  file: string;
  weight: string;
  style: string;
}

export interface Model {
  info: ImportInfo;
  /** Colour tokens in tokens.json order, including the accent-2 stand-in. */
  colorNames: string[];
  /** A colour's CSS value per theme; aliases become var(--rs-…). */
  colorCss: (name: string, theme: Theme) => string;
  /** A colour's resolved literal value per theme (aliases followed). */
  colorValue: (name: string, theme: Theme) => string;
  scalar: (family: ScalarFamily) => [name: string, value: string][];
  shadows: [name: string, value: Record<Theme, string>][];
  families: TokensJson["type"]["families"];
  textStyles: TextStyle[];
  /** The interface faces actually imported into src/source/fonts. */
  fontFaces: FontFace[];
}

export type ScalarFamily =
  | "spacing"
  | "radius"
  | "blueprint"
  | "component"
  | "motion"
  | "fontWeight"
  | "breakpoint"
  | "layout";

const ALIAS = /^\{([a-z0-9-]+)\}$/;

/** The machine-derived accent-2 stand-in: generated, never exposed (ARCHITECTURE §6.2). */
export const isAccent2 = (name: string): boolean =>
  name === "color-accent-2" || name.startsWith("color-accent-2-");

export function loadModel(
  tokens: TokensJson,
  info: ImportInfo,
  importedFonts: string[],
): Model {
  const colors = new Map(tokens.color.tokens.map((t) => [t.name, t.value]));

  const perTheme = (value: Themed, theme: Theme): string =>
    typeof value === "string" ? value : value[theme];

  const colorValue = (name: string, theme: Theme, depth = 0): string => {
    if (depth > 16) throw new Error(`alias loop at ${name}`);
    const raw = colors.get(name);
    if (raw === undefined) throw new Error(`unknown colour token ${name}`);
    const v = perTheme(raw, theme);
    const alias = ALIAS.exec(v);
    return alias?.[1] ? colorValue(alias[1], theme, depth + 1) : v;
  };

  const colorCss = (name: string, theme: Theme): string => {
    const raw = colors.get(name);
    if (raw === undefined) throw new Error(`unknown colour token ${name}`);
    const v = perTheme(raw, theme);
    const alias = ALIAS.exec(v);
    return alias?.[1] ? `var(--rs-${alias[1]})` : v;
  };

  const scalar = (family: ScalarFamily): [string, string][] =>
    tokens[family].tokens.map((t) => {
      if (typeof t.value !== "string")
        throw new Error(`${t.name} is themed; expected one value`);
      return [t.name, t.value];
    });

  const textStyles: TextStyle[] = tokens.type.groups.flatMap((g) => {
    if (!(g.family in tokens.type.families))
      throw new Error(`text group ${g.name} uses unknown family ${g.family}`);
    const family = g.family as TextStyle["family"];
    return g.styles.map((s) => ({
      name: s.name,
      family,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight,
      fontWeight: s.fontWeight,
      letterSpacing: s.letterSpacing,
    }));
  });

  const fontFaces = tokens.type.fonts
    .map((f) => ({ ...f, file: f.file.split("/").pop() ?? f.file }))
    .filter((f) => importedFonts.includes(f.file));

  return {
    info,
    colorNames: tokens.color.tokens.map((t) => t.name),
    colorCss,
    colorValue: (name, theme) => colorValue(name, theme),
    scalar,
    shadows: tokens.shadow.tokens.map((t) => {
      if (typeof t.value === "string")
        return [t.name, { light: t.value, dark: t.value }];
      return [t.name, t.value];
    }),
    families: tokens.type.families,
    textStyles,
    fontFaces,
  };
}

export function readSource(): {
  tokens: TokensJson;
  info: ImportInfo;
  importedFonts: string[];
} {
  const tokens = JSON.parse(
    readFileSync(join(SOURCE_DIR, "tokens.json"), "utf8"),
  ) as TokensJson;
  const manifest = JSON.parse(
    readFileSync(join(SOURCE_DIR, "IMPORTED_FROM.json"), "utf8"),
  ) as ImportInfo & { files: Record<string, string> };
  const importedFonts = Object.keys(manifest.files)
    .filter((f) => f.startsWith("fonts/"))
    .map((f) => f.slice("fonts/".length));
  return {
    tokens,
    info: {
      pluginVersion: manifest.pluginVersion,
      artifactVersion: manifest.artifactVersion,
    },
    importedFonts,
  };
}
