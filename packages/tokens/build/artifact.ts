// The design-system artifact's own two files, written from our source so the
// artifact mirrors this repo: tokens.json in its list format, and tokens.css
// with unprefixed variables and the text-style classes its cards use.
// Publishing them to the artifact is a manual, reviewed step.
import type { Model, Theme, Token } from "./model.ts";

const FAMILIES = [
  "typography",
  "spacing",
  "radius",
  "shadow",
  "size",
  "layout",
  "component",
  "duration",
  "easing",
  "zIndex",
  "breakpoint",
];

const em = (tracking: number): string => `${String(tracking)}em`;

/** Semantic colours first, then the ramps, as the artifact lists them. */
const colours = (m: Model): Token[] => {
  const all = m.family("color");
  return [
    ...all.filter((t) => t.tier !== "primitive"),
    ...all.filter((t) => t.tier === "primitive"),
  ];
};

export function artifactJson(m: Model): string {
  const token = (t: Token) => ({
    name: t.name,
    value: t.themed ? t.value : t.value.light,
    ...(t.description ? { usage: t.description } : {}),
  });
  const groups = [...new Set(m.textStyles.map((s) => s.group))].map((name) => {
    const styles = m.textStyles.filter((s) => s.group === name);
    return {
      name,
      family: styles[0]?.family,
      styles: styles.map((s) => ({
        name: s.name,
        fontSize: `${String(s.fontSize)}px`,
        lineHeight: `${String(s.lineHeight)}px`,
        fontWeight: s.fontWeight,
        ...(s.tracking === 0 ? {} : { letterSpacing: em(s.tracking) }),
        ...(s.description ? { usage: s.description } : {}),
        ...(s.sample ? { sample: s.sample } : {}),
      })),
    };
  });
  const value = {
    name: m.system.name,
    version: 3,
    color: {
      themes: [
        { id: "light", name: "Light" },
        { id: "dark", name: "Dark" },
      ],
      tokens: colours(m).map(token),
    },
    type: {
      fonts: m.fontFaces,
      families: Object.fromEntries(
        m
          .family("fontFamily")
          .map((t) => [t.name.replace(/^font-/, ""), t.value.light]),
      ),
      groups,
    },
    ...Object.fromEntries(
      FAMILIES.map((f) => {
        const note = m.note(f);
        return [
          f,
          { ...(note ? { note } : {}), tokens: m.family(f).map(token) },
        ];
      }),
    ),
  };
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function artifactCss(m: Model): string {
  const out = [`/* ${m.system.name} — generated from tokens.json */`];
  const block = (selector: string, tokens: Token[], theme: Theme) => {
    out.push(
      `${selector} {`,
      ...tokens.map((t) => `  --${t.name}: ${t.value[theme]};`),
      "}",
    );
  };
  const themed = m.tokens.filter((t) => t.themed);
  block(':root, [data-theme="light"]', themed, "light");
  block('[data-theme="dark"]', themed, "dark");
  block(
    ":root",
    m.tokens.filter((t) => !t.themed),
    "light",
  );
  for (const s of m.textStyles)
    out.push(
      `.${s.name} { font-family: var(--font-${s.family}); font-size: ${String(s.fontSize)}px; line-height: ${String(s.lineHeight)}px; font-weight: ${String(s.fontWeight)};${s.tracking === 0 ? "" : ` letter-spacing: ${em(s.tracking)};`} }`,
    );
  for (const f of m.fontFaces)
    out.push(
      "@font-face {",
      `  font-family: "${f.family}";`,
      `  src: url("${f.file}") format("woff2");`,
      `  font-weight: ${f.weight};`,
      `  font-style: ${f.style};`,
      "  font-display: swap;",
      ...(f.unicodeRange ? [`  unicode-range: ${f.unicodeRange};`] : []),
      "}",
    );
  return `${out.join("\n")}\n`;
}
