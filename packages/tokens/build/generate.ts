// pnpm tokens         write every generated file
// pnpm tokens:check   fail if any is out of date
//
// From design/web-ds/, the pinned copy of the design system:
//   packages/tokens/src/tokens.json                the W3C Design Tokens file
//   packages/tokens/src/generated/tokens.css       --rw- variables and fonts
//   packages/tokens/src/generated/tokens.ts        typed constants
//   packages/ui/theme.css                          the Tailwind v4 theme
//   packages/ui/src/lib/theme-names.generated.ts   names for tailwind-merge
//   packages/eslint-config/src/tokens.generated.js names for the lint rule
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { checkAll } from "./contrast.ts";
import { toDtcg } from "./dtcg.ts";
import {
  loadModel,
  type Model,
  type Theme,
  THEMES,
  type Token,
} from "./model.ts";
import { PACKAGE_ROOT, readBundle, readPin } from "./reference.ts";

const UI = join(PACKAGE_ROOT, "..", "ui");
export const OUTPUTS = {
  tokensJson: join(PACKAGE_ROOT, "src", "tokens.json"),
  tokensCss: join(PACKAGE_ROOT, "src", "generated", "tokens.css"),
  tokensTs: join(PACKAGE_ROOT, "src", "generated", "tokens.ts"),
  themeCss: join(UI, "theme.css"),
  themeNamesTs: join(UI, "src", "lib", "theme-names.generated.ts"),
  lintTokensJs: join(
    PACKAGE_ROOT,
    "..",
    "eslint-config",
    "src",
    "tokens.generated.js",
  ),
} as const;

const NOTICE =
  "GENERATED from design/web-ds/tokens.json by `pnpm tokens`. Do not edit.";

// ─── tokens.css ─────────────────────────────────────────────────────────────

export function tokensCss(m: Model): string {
  const out: string[] = [`/* ${NOTICE} */`, ""];
  for (const f of m.fontFaces)
    out.push(
      "@font-face {",
      `  font-family: "${f.family}";`,
      `  src: url("../${f.file}") format("woff2");`,
      `  font-weight: ${f.weight};`,
      `  font-style: ${f.style};`,
      "  font-display: swap;",
      ...(f.unicodeRange ? [`  unicode-range: ${f.unicodeRange};`] : []),
      "}",
    );
  const value = (t: Token, theme: Theme): string => {
    const a = t.alias[theme];
    return a ? `var(--rw-${a})` : t.value[theme];
  };
  const block = (
    selector: string,
    tokens: Token[],
    theme: Theme,
    head?: string,
  ) => {
    out.push("", `${selector} {`);
    if (head) out.push(`  ${head}`);
    for (const t of tokens) out.push(`  --rw-${t.name}: ${value(t, theme)};`);
    out.push("}");
  };
  block(
    ":root",
    m.tokens.filter((t) => !t.themed),
    "light",
  );
  const themed = m.tokens.filter((t) => t.themed);
  block(
    ':root,\n[data-theme="light"]',
    themed,
    "light",
    "color-scheme: light;",
  );
  block('[data-theme="dark"]', themed, "dark", "color-scheme: dark;");
  return `${out.join("\n")}\n`;
}

// ─── tokens.ts ──────────────────────────────────────────────────────────────

export function tokensTs(m: Model): string {
  const flat = (family: string) =>
    Object.fromEntries(m.family(family).map((t) => [t.name, t.value.light]));
  const themed = (family: string) =>
    Object.fromEntries(
      THEMES.map((th) => [
        th,
        Object.fromEntries(
          m
            .family(family)
            .filter((t) => t.tier !== "primitive")
            .map((t) => [t.name, t.value[th]]),
        ),
      ]),
    );
  const constant = (name: string, value: unknown, doc: string): string =>
    `/** ${doc} */\nexport const ${name} = ${JSON.stringify(value, null, 2)} as const;\n`;
  return [
    `// ${NOTICE}`,
    "",
    constant(
      "designSystem",
      m.system,
      "The design system, and the version these values come from.",
    ),
    constant(
      "color",
      themed("color"),
      "Semantic colours per theme, for charts, canvas and email. In CSS use the theme utilities.",
    ),
    constant("shadow", themed("shadow"), "Shadows per theme."),
    constant(
      "typography",
      flat("typography"),
      "The type ladder: sizes, line heights, tracking and weights.",
    ),
    constant("space", flat("spacing"), "The 4px spacing grid."),
    constant("radius", flat("radius"), "Corner radii."),
    constant(
      "size",
      flat("size"),
      "Control, icon, avatar and touch-target sizes.",
    ),
    constant(
      "layout",
      flat("layout"),
      "Grid, page margins, containers and the app frame.",
    ),
    constant(
      "component",
      { ...flat("component"), ...flat("effect") },
      "Component measurements and effects: each belongs to the component it names.",
    ),
    constant("duration", flat("duration"), "Motion durations."),
    constant("easing", flat("easing"), "Motion curves."),
    constant("zIndex", flat("zIndex"), "Stacking order."),
    constant(
      "breakpoint",
      flat("breakpoint"),
      "Viewport and container breakpoints.",
    ),
    constant("fontFamily", flat("fontFamily"), "Font stacks."),
    constant(
      "textStyle",
      Object.fromEntries(
        m.textStyles.map((s) => [
          s.name,
          {
            fontFamily: s.family,
            fontSize: `${String(s.fontSize)}px`,
            lineHeight: `${String(s.lineHeight)}px`,
            fontWeight: s.fontWeight,
            letterSpacing: s.tracking === 0 ? "0" : `${String(s.tracking)}em`,
            group: s.group,
            usage: s.description ?? "",
            sample: s.sample ?? "",
          },
        ]),
      ),
      "Text styles.",
    ),
    constant(
      "tokenInfo",
      Object.fromEntries(
        m.tokens.map((t) => [
          t.name,
          { tier: t.tier, family: t.family, usage: t.description ?? "" },
        ]),
      ),
      "Every token's tier, family and usage note, for documentation.",
    ),
    constant(
      "contrast",
      checkAll(m).map(({ theme, fg, bg, min, ratio, what }) => ({
        theme,
        fg,
        bg,
        min,
        ratio: Number(ratio.toFixed(2)),
        what,
      })),
      "WCAG contrast of every documented pair.",
    ),
    "export type Theme = keyof typeof color;",
    "export type ColorToken = keyof (typeof color)[Theme];",
    "export type TextStyleName = keyof typeof textStyle;",
    "",
  ].join("\n");
}

// ─── theme.css (Tailwind v4) ────────────────────────────────────────────────

/** space-2-5 → 2_5, which Tailwind writes as the utility p-2.5. */
const spaceKey = (name: string): string =>
  name.replace(/^space-/, "").replace("-", "_");

/**
 * Colours by what they paint, so utilities read as English: color-bg-subtle is
 * bg-subtle, color-text-muted is text-muted, color-border-strong is
 * border-strong. The bare color-bg, color-text and color-border are -default.
 */
function colorKey(name: string): string {
  const m = /^color-(bg|text|border)(?:-(.+))?$/.exec(name);
  if (!m) return `color-${name.slice("color-".length)}`;
  const ns = {
    bg: "background-color",
    text: "text-color",
    border: "border-color",
  }[m[1] as "bg" | "text" | "border"];
  return `${ns}-${m[2] ?? "default"}`;
}

/** Component tokens that aren't lengths a part is sized or spaced by. */
const notSpacing = (name: string): boolean =>
  /^(opacity|motion|grid|ring|pattern)-/.test(name) ||
  name.startsWith("map-dash-") ||
  /-(dash|dash-\w+|weight|scale|stroke|stroke-\w+|tracking-\w+)$/.test(name) ||
  NOT_SPACING.has(name);
const NOT_SPACING = new Set([
  "glass-blur",
  "glass-blur-strong",
  "glass-saturate",
  "blur-scrim",
  "chart-bar-group-gap",
  "hero-perspective",
  "hero-tilt",
  "map-imagery-saturation",
  "map-detail-zoom",
  "map-preview-opacity",
  "radius-inner-offset",
]);

export function themeCss(m: Model): string {
  const t: string[] = [];
  const set = (key: string, value: string) => t.push(`  --${key}: ${value};`);
  const ref = (key: string, token: string) => {
    if (!m.byName.has(token)) throw new Error(`theme.css needs ${token}`);
    set(key, `var(--rw-${token})`);
  };
  const each = (family: string, key: (name: string) => string | undefined) => {
    for (const { name, tier } of m.family(family)) {
      if (family === "color" && tier === "primitive") continue;
      const k = key(name);
      if (k) ref(k, name);
    }
  };
  const section = (s: string) => t.push("", `  /* ${s} */`);
  const literal = (token: string): string => {
    const v = m.byName.get(token);
    if (!v) throw new Error(`theme.css needs ${token}`);
    return v.value.light;
  };

  section("Remove Tailwind's defaults: only Rensaar tokens exist.");
  for (const ns of [
    "color",
    "font",
    "font-weight",
    "text",
    "leading",
    "tracking",
    "radius",
    "shadow",
    "inset-shadow",
    "drop-shadow",
    "text-shadow",
    "blur",
    "perspective",
    "aspect",
    "breakpoint",
    "container",
    "ease",
    "animate",
  ])
    set(`${ns}-*`, "initial");
  set("spacing", "initial");

  section("Colour: semantic only. The ramps are not utilities.");
  each("color", colorKey);
  // A field's edge darkens to the muted text colour on hover.
  ref("border-color-control-hover", "color-text-muted");
  // A drawn line or handle, such as a stepper's line or a sheet's grabber.
  ref("background-color-rule", "color-border");
  ref("text-decoration-color-control", "color-border-control");
  ref("background-color-rule-strong", "color-border-strong");
  ref("background-color-rule-control", "color-border-control");
  ref("stroke-control", "color-border-control");
  ref("stroke-muted", "color-bg-muted");

  section("Type: text styles carry size, line height, weight and tracking.");
  for (const f of m.family("fontFamily")) ref(f.name, f.name);
  for (const n of ["regular", "medium", "semibold", "display"])
    // `font-display` is the display family, so this weight goes by its full name.
    ref(
      `font-weight-${n === "display" ? "weight-display" : n}`,
      `font-weight-${n}`,
    );
  for (const s of m.textStyles) {
    const k = `text-${s.name.replace(/^text-/, "")}`;
    set(k, `${String(s.fontSize)}px`);
    set(`${k}--line-height`, `${String(s.lineHeight)}px`);
    set(`${k}--font-weight`, String(s.fontWeight));
    if (s.tracking !== 0)
      set(`${k}--letter-spacing`, `${String(s.tracking)}em`);
  }
  // Initials are 40% of the avatar, and never smaller than the smallest text.
  for (const { name } of m
    .family("size")
    .filter((s) => s.name.startsWith("avatar-"))) {
    set(
      `text-${name}`,
      `max(var(--rw-font-size-2xs), calc(var(--rw-${name}) * var(--rw-avatar-initials-scale)))`,
    );
    set(`text-${name}--line-height`, "1");
    ref(`text-${name}--font-weight`, "font-weight-semibold");
  }
  ref("text-avatar-xs--letter-spacing", "avatar-initials-tracking-xs");
  ref("text-underline-offset-link", "space-0-5");
  // A dotted line stands a little further off.
  ref("text-underline-offset-preview", "space-1");
  for (const n of ["2xl", "3xl"]) {
    ref(`text-${n}`, `font-size-${n}`);
    ref(`text-${n}--line-height`, `line-height-${n}`);
  }
  each("typography", (n) =>
    n.startsWith("tracking-")
      ? n
      : n.startsWith("line-height-")
        ? n.replace("line-height-", "leading-")
        : undefined,
  );

  section(
    "Space and size: p-4, gap-2.5, h-control-md, size-icon-md, px-button-padding-md.",
  );
  set("spacing-0", "0px");
  each("spacing", (n) => `spacing-${spaceKey(n)}`);
  // Not "min": Tailwind's `w-min` means the content's own width.
  each("size", (n) => `spacing-${n.replace("target-touch", "touch")}`);
  for (const vp of ["mobile", "tablet", "desktop"]) {
    ref(`spacing-gutter-${vp}`, `grid-gutter-${vp}`);
    ref(`spacing-margin-${vp}`, `page-margin-${vp}`);
  }
  for (const n of [
    "sidebar-width",
    "sheet-nav-width",
    "topbar-height",
    "canvas-panel-width",
    "canvas-inspector-width",
    "canvas-statusbar-height",
    "canvas-line-weight",
    "splitter-size",
    "scale-bar-segment",
    "command-palette-width",
    "notifications-width",
    "workspace-menu-width",
    "save-bar-width",
    "hero-headline-measure",
    "section-head-measure",
    "auth-form-width",
    "chart-hint-min-width",
    "checklist-width",
    "account-menu-width",
  ])
    ref(`spacing-${n}`, n);
  for (const family of ["component", "effect"])
    each(family, (n) => (notSpacing(n) ? undefined : `spacing-${n}`));
  // Derived lengths, so a part follows the token it depends on.
  // Room for an icon at the start of a field: its inset, the icon, a gap.
  set(
    "spacing-input-icon-inset",
    "calc(var(--rw-space-2-5) + var(--rw-icon-md) + var(--rw-space-2))",
  );
  set(
    "spacing-switch-travel",
    "calc(var(--rw-switch-width) - var(--rw-switch-thumb) - var(--rw-space-1))",
  );
  set(
    "spacing-segment-height",
    "calc(var(--rw-control-sm) - 2 * var(--rw-segmented-padding) + var(--rw-space-1))",
  );
  // Over a canvas: clear of the tool column, of the tool row on phones, and of
  // an inspector floating at the right edge.
  set(
    "spacing-canvas-beside-tools",
    "calc(var(--rw-space-3) * 2 + var(--rw-control-md))",
  );
  set(
    "spacing-canvas-above-tools",
    "calc(var(--rw-space-3) + max(var(--rw-space-3), var(--canvas-inset-bottom, 0px)) + var(--rw-target-touch))",
  );
  // A canvas's tools keep space-3 from its edges, or the safe area where a
  // canvas fills the window (canvas-insets-safe, in a Viewer).
  set(
    "spacing-canvas-edge-left",
    "max(var(--rw-space-3), var(--canvas-inset-left, 0px))",
  );
  set(
    "spacing-canvas-edge-right",
    "max(var(--rw-space-3), var(--canvas-inset-right, 0px))",
  );
  set(
    "spacing-canvas-edge-bottom",
    "max(var(--rw-space-3), var(--canvas-inset-bottom, 0px))",
  );
  set(
    "spacing-canvas-beside-inspector",
    "calc(var(--rw-space-3) * 2 + var(--rw-canvas-inspector-width))",
  );
  // The map's bottom tools, clear of the imagery's credit: one line of it, and
  // two where the map is narrow.
  set("spacing-map-foot", "calc(var(--rw-space-3) + var(--rw-space-6))");
  set("spacing-map-foot-narrow", "calc(var(--rw-space-3) + var(--rw-space-8))");
  set(
    "spacing-statusbar-toggle",
    "calc(var(--rw-canvas-statusbar-height) - var(--rw-space-1))",
  );
  // A list that fills a panel of its own: a command palette, notifications.
  ref("spacing-panel-list-max-height", "listbox-max-height-long");
  // Where, field, condition, value, remove; on phones the three fields stack.
  ref("grid-template-columns-filter", "grid-filter-row");
  set(
    "grid-template-columns-filter-stacked",
    "minmax(0, 1fr) var(--rw-control-md)",
  );
  ref("grid-template-columns-details", "grid-details");
  set(
    "grid-template-columns-details-wide",
    "var(--rw-details-label-width) minmax(0, 1fr)",
  );
  // The site pages: the map beside its panels, and on phones over a sheet that
  // stops at three heights.
  set(
    "grid-template-columns-review",
    "var(--rw-canvas-panel-width) minmax(0, 1fr)",
  );
  set(
    "grid-template-columns-review-details",
    "var(--rw-canvas-panel-width) minmax(0, 1fr) var(--rw-canvas-inspector-width)",
  );
  set(
    "grid-template-columns-review-summary",
    "var(--rw-canvas-inspector-width) minmax(0, 1fr)",
  );
  set(
    "grid-template-rows-sheet-peek",
    "minmax(0, 1fr) var(--rw-sheet-peek-height)",
  );
  set("grid-template-rows-sheet-half", "minmax(0, 52fr) minmax(0, 48fr)");
  set("grid-template-rows-sheet-full", "minmax(0, 1fr) minmax(0, 3fr)");
  // The Viewer's head: title, quiet text, actions and close on one line; under
  // 600 px of its width, title and close over quiet text and actions.
  set(
    "grid-template-columns-viewer-head",
    "minmax(0, auto) minmax(0, 1fr) auto auto",
  );
  set("grid-template-columns-viewer-head-narrow", "minmax(0, 1fr) auto");
  // The marketing footer: the brand, then three columns of links.
  ref("grid-template-columns-footer", "grid-footer");
  each("effect", (n) => (n.startsWith("opacity-") ? n : undefined));

  section("Shape, depth, blur and stacking.");
  each("radius", (n) => n);
  each("shadow", (n) => n);
  // A focused field keeps its lift under the focus halo.
  set(
    "shadow-field-focus",
    "var(--rw-shadow-field-rest), var(--rw-shadow-focus)",
  );
  set(
    "shadow-field-focus-danger",
    "var(--rw-shadow-field-rest), var(--rw-shadow-focus-danger)",
  );
  set(
    "shadow-switch-track",
    "var(--rw-shadow-field), var(--rw-shadow-ring-subtle)",
  );
  // Hairlines drawn inside an element, which take no room (badges).
  set("shadow-hairline", "inset 0 0 0 1px var(--rw-color-border)");
  set(
    "shadow-hairline-strong",
    "inset 0 0 0 1px var(--rw-color-border-strong)",
  );
  set("shadow-choice-on", "inset 0 1px 0 var(--rw-color-sheen)");
  set(
    "shadow-avatar-stack",
    "0 0 0 var(--rw-ring-separation) var(--rw-color-surface)",
  );
  // A count on a bell stands clear of it.
  set(
    "shadow-count",
    "0 0 0 var(--rw-ring-separation) var(--rw-color-surface)",
  );
  set(
    "shadow-status-live",
    "0 0 0 var(--rw-ring-halo) var(--rw-color-success-subtle)",
  );
  set(
    "shadow-step-current",
    "0 0 0 var(--rw-ring-step-edge) var(--rw-color-brand), 0 0 0 var(--rw-ring-step-halo) var(--rw-color-brand-subtle)",
  );
  // A slider's thumb: a soft halo on hover, the focus halo on focus.
  set(
    "shadow-thumb-hover",
    "var(--rw-shadow-thumb), 0 0 0 var(--rw-space-1) var(--rw-color-state-hover)",
  );
  set("shadow-thumb-focus", "var(--rw-shadow-thumb), var(--rw-shadow-focus)");
  // Marketing: the product's frame in a hero, and the recommended plan.
  set(
    "shadow-hero-frame",
    "var(--rw-shadow-2xl), 0 0 0 1px var(--rw-color-border), inset 0 1px 0 var(--rw-color-glass-highlight)",
  );
  set(
    "shadow-plan-featured",
    "var(--rw-shadow-lg), 0 0 0 1px var(--rw-color-brand)",
  );
  set("shadow-glass-scrolled", "var(--rw-shadow-glass), var(--rw-shadow-md)");
  // Just inside a card's hairline, so a filled footer meets its corners; a dialog's likewise.
  set(
    "radius-md-inner",
    "calc(var(--rw-radius-md) - var(--rw-radius-inner-offset))",
  );
  set(
    "radius-lg-inner",
    "calc(var(--rw-radius-lg) - var(--rw-radius-inner-offset))",
  );
  // A segment's corner is concentric with its track's.
  set(
    "radius-segment",
    "calc(var(--rw-radius-sm) - var(--rw-segmented-padding))",
  );
  ref("blur-glass", "glass-blur");
  ref("blur-glass-strong", "glass-blur-strong");
  ref("blur-scrim", "blur-scrim");
  ref("backdrop-saturate-glass", "glass-saturate");
  each("zIndex", (n) => n.replace(/^z-/, "z-index-"));

  section(
    "Motion: a transition is duration-fast and ease-standard unless it says otherwise.",
  );
  ref("default-transition-duration", "duration-fast");
  ref("default-transition-timing-function", "ease-standard");
  each("duration", (n) => `transition-${n}`);
  each("easing", (n) => n);
  set("animate-spinner", "rw-spin var(--rw-duration-spinner) linear infinite");
  set(
    "animate-skeleton",
    "rw-shimmer var(--rw-duration-skeleton) var(--rw-ease-standard) infinite",
  );
  set(
    "animate-dialog",
    "rw-enter-up var(--rw-duration-slow) var(--rw-ease-enter) both",
  );
  // A card's save footer, as its section gets something to save.
  set(
    "animate-footer",
    "rw-enter-up var(--rw-duration-base) var(--rw-ease-enter) both",
  );
  set(
    "animate-menu",
    "rw-enter-pop var(--rw-duration-base) var(--rw-ease-enter) both",
  );
  set(
    "animate-toast",
    "rw-enter-up var(--rw-duration-slow) var(--rw-ease-spring) both",
  );
  set(
    "animate-fade",
    "rw-enter-fade var(--rw-duration-base) var(--rw-ease-standard) both",
  );
  // The check mark in a field whose value was accepted.
  set(
    "animate-mark",
    "rw-enter-fade var(--rw-duration-fast) var(--rw-ease-enter) both",
  );
  set(
    "animate-drawer",
    "rw-enter-right var(--rw-duration-slow) var(--rw-ease-enter) both",
  );
  set(
    "animate-nav-sheet",
    "rw-enter-left var(--rw-duration-slower) var(--rw-ease-enter) both",
  );
  set(
    "animate-sheet",
    "rw-enter-up var(--rw-duration-slower) var(--rw-ease-enter) both",
  );
  // A marketing block arriving as it scrolls into view; it sets --i to take its turn.
  set(
    "animate-reveal",
    "rw-reveal var(--rw-duration-slower) var(--rw-ease-enter) calc(var(--i, 0) * var(--rw-duration-stagger)) both",
  );
  set(
    "animate-accordion-open",
    "rw-accordion-open var(--rw-duration-base) var(--rw-ease-standard)",
  );
  set(
    "animate-accordion-close",
    "rw-accordion-close var(--rw-duration-base) var(--rw-ease-standard)",
  );
  set(
    "animate-exit",
    "rw-exit var(--rw-duration-exit) var(--rw-ease-exit) both",
  );
  // The hero's glows glide once into place; hero-settle sets --rw-hero-settle.
  set(
    "animate-hero-settle-brand",
    "rw-hero-settle-brand var(--rw-hero-settle) var(--rw-ease-drift) 1 both",
  );
  set(
    "animate-hero-settle-teal",
    "rw-hero-settle-teal calc(var(--rw-hero-settle) * 0.875) var(--rw-ease-drift) 1 both",
  );
  set(
    "animate-hero-settle-sun",
    "rw-hero-settle-sun calc(var(--rw-hero-settle) * 0.9375) var(--rw-ease-drift) 1 both",
  );
  t.push(
    "  @keyframes rw-spin { to { transform: rotate(360deg); } }",
    "  @keyframes rw-hero-settle-brand { from { transform: translateX(calc(var(--rw-hero-drift-x) * -0.5)) scale(var(--rw-hero-drift-scale)); } }",
    "  @keyframes rw-hero-settle-teal { from { transform: translate(var(--rw-hero-drift-x), calc(var(--rw-hero-drift-y) * -1)); } }",
    "  @keyframes rw-hero-settle-sun { from { transform: translate(calc(var(--rw-hero-drift-x) * -1), calc(var(--rw-hero-drift-y) * -1)); } }",
    "  @keyframes rw-shimmer { to { transform: translateX(100%); } }",
    "  @keyframes rw-enter-up { from { opacity: 0; transform: translateY(var(--rw-motion-enter-offset)) scale(var(--rw-motion-enter-scale)); } }",
    "  @keyframes rw-reveal { from { opacity: 0; transform: translateY(var(--rw-motion-reveal-offset)); } }",
    "  @keyframes rw-enter-pop { from { opacity: 0; transform: scale(var(--rw-motion-pop-scale)); } }",
    "  @keyframes rw-enter-fade { from { opacity: 0; } }",
    "  @keyframes rw-enter-right { from { transform: translateX(100%); } }",
    "  @keyframes rw-enter-left { from { transform: translateX(-100%); } }",
    "  @keyframes rw-accordion-open { from { height: 0; } to { height: var(--radix-accordion-content-height); } }",
    "  @keyframes rw-accordion-close { from { height: var(--radix-accordion-content-height); } to { height: 0; } }",
    "  @keyframes rw-exit { to { opacity: 0; } }",
    "  @keyframes rw-pulse { 50% { opacity: 1; } }",
  );

  section("Viewports, and container queries at the same widths.");
  for (const n of ["tablet", "desktop", "wide"]) {
    set(`breakpoint-${n}`, literal(`bp-${n}`));
    set(`container-${n}`, literal(`bp-${n}`));
  }
  for (const n of ["app", "marketing", "prose"])
    ref(`container-${n}`, `container-${n}`);
  ref("container-lead", "measure-lead");
  ref("container-body", "measure-body");

  const glass = (
    name: string,
    bg: string,
    blur: string,
    solid: string,
    shadow?: string,
  ) => [
    `@utility ${name} {`,
    `  background-color: var(--rw-${bg});`,
    `  backdrop-filter: blur(var(--rw-${blur})) saturate(var(--rw-glass-saturate));`,
    ...(shadow ? [`  box-shadow: var(--rw-${shadow});`] : []),
    "  @supports not (backdrop-filter: blur(1px)) {",
    `    background-color: var(--rw-${solid});`,
    "  }",
    "  @media (prefers-reduced-transparency: reduce) {",
    `    background-color: var(--rw-${solid});`,
    "    backdrop-filter: none;",
    "  }",
    "}",
  ];

  return [
    `/* ${NOTICE} */`,
    "",
    '@import "@rensaar/tokens/tokens.css";',
    "",
    "/* Dark mode is a variable switch; `dark:` exists for the rare exception. */",
    '@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));',
    "",
    "@theme inline {",
    ...t.slice(1),
    "}",
    "",
    "/* Glass: falls back to a solid surface without blur or with reduced transparency. */",
    ...glass(
      "glass",
      "color-surface-glass",
      "glass-blur",
      "color-bg",
      "shadow-glass",
    ),
    ...glass(
      "glass-float",
      "color-surface-glass",
      "glass-blur",
      "color-bg",
      "shadow-glass-float",
    ),
    ...glass(
      "glass-strong",
      "color-surface-glass-strong",
      "glass-blur-strong",
      "color-surface-overlay",
    ),
    "/* Tools, legend and zoom floating over a drawing: the strong glass, legible on dense lines. */",
    ...glass(
      "glass-chrome",
      "color-surface-glass-strong",
      "glass-blur",
      "color-surface-overlay",
      "shadow-glass-float",
    ),
    "/* On a map it is solid, so the imagery can't change its contrast, and its focus rings stay inside it. */",
    "@utility map-surface {",
    "  & .glass-chrome {",
    "    background-color: var(--rw-color-surface-overlay);",
    "    backdrop-filter: none;",
    "  }",
    "  & .glass-chrome:focus-visible, & .glass-chrome :focus-visible {",
    "    outline-offset: calc(var(--rw-space-1) * -1);",
    "  }",
    "}",
    "/* The map's own focus, inside its edge and over the drawing. */",
    "@utility map-focus {",
    "  box-shadow: inset 0 0 0 var(--rw-map-line-width-selected) var(--rw-color-map-selection), inset 0 0 0 calc(var(--rw-map-line-width-selected) + var(--rw-map-casing-width)) var(--rw-color-map-casing);",
    "}",
    "/* The area being dragged out on a map. */",
    "@utility map-marquee {",
    "  border: var(--rw-map-line-width-thin) dashed var(--rw-color-map-selection);",
    "  background-color: var(--rw-color-map-selection-fill);",
    "  box-shadow: 0 0 0 var(--rw-map-casing-width) var(--rw-color-map-casing);",
    "}",
    "",
    "/* The edge of a surface that floats over a picture: the map casing, which shows on any ground. */",
    "@utility casing-edge {",
    "  box-shadow: 0 0 0 1px var(--rw-color-map-casing), var(--rw-shadow-lg);",
    "}",
    "/* A ring outside that edge. */",
    "/* Something changed: 2 pulses, after an entrance would have ended. Under prefers-reduced-motion it stands still until the class goes. It has its own layer, so it neither stops nor replays the surface's animation. */",
    "@utility attention-ring {",
    "  position: relative;",
    "  &::after {",
    '    content: "";',
    "    position: absolute;",
    "    inset: 0;",
    "    border-radius: inherit;",
    "    box-shadow: 0 0 0 1px var(--rw-color-map-casing), 0 0 0 3px var(--rw-color-brand);",
    "    pointer-events: none;",
    "    opacity: 0;",
    "    animation: rw-pulse var(--rw-duration-slower) var(--rw-ease-standard) var(--rw-duration-slow) 2;",
    "    @media (prefers-reduced-motion: reduce) {",
    "      animation: none;",
    "      opacity: 1;",
    "    }",
    "  }",
    "}",
    "/* Something is wrong here: a still ring. */",
    "@utility danger-ring {",
    "  box-shadow: 0 0 0 1px var(--rw-color-map-casing), 0 0 0 3px var(--rw-color-danger), var(--rw-shadow-lg);",
    "}",
    "",
    "/* The dot grid under a drawing. */",
    "@utility canvas-dots {",
    "  background-image: radial-gradient(var(--rw-color-canvas-grid) 1px, transparent 1.5px);",
    "  background-size: var(--rw-space-5) var(--rw-space-5);",
    "}",
    "/* Gradients are recipes from the design system's bundle.css, built from its colours. */",
    "/* Marketing backgrounds: the hero's dawn, the glow on a dark band, and the patterns. */",
    "@utility hero-backdrop {",
    "  background-image: radial-gradient(60% 50% at 50% 0%, var(--rw-color-glow-brand), transparent 70%), radial-gradient(35% 30% at 85% 8%, var(--rw-color-glow-teal), transparent 70%), radial-gradient(30% 28% at 14% 12%, var(--rw-color-glow-sun), transparent 70%);",
    "}",
    '/* The same dawn as three glows, each its own box, for motion="settle". At rest it is hero-backdrop. */',
    "@utility hero-glow-brand {",
    "  left: 8%;",
    "  top: -35%;",
    "  width: 84%;",
    "  height: 70%;",
    "  background-image: radial-gradient(closest-side, var(--rw-color-glow-brand), transparent);",
    "}",
    "@utility hero-glow-teal {",
    "  left: 60.5%;",
    "  top: -13%;",
    "  width: 49%;",
    "  height: 42%;",
    "  background-image: radial-gradient(closest-side, var(--rw-color-glow-teal), transparent);",
    "}",
    "@utility hero-glow-sun {",
    "  left: -7%;",
    "  top: -7.6%;",
    "  width: 42%;",
    "  height: 39.2%;",
    "  background-image: radial-gradient(closest-side, var(--rw-color-glow-sun), transparent);",
    "}",
    "/* The settle time: --rw-hero-settle-duration on any ancestor, never above duration-hero-settle. */",
    "@utility hero-settle {",
    "  --rw-hero-settle: min(var(--rw-hero-settle-duration, var(--rw-duration-hero-settle)), var(--rw-duration-hero-settle));",
    "}",
    "/* A hero's optional pattern: fades from the top and keeps the headline's column clear. */",
    "@utility hero-pattern {",
    "  --rw-hero-pattern-clear: calc(var(--rw-hero-headline-measure) / 2);",
    "  mask-image: linear-gradient(to bottom, #000, transparent 60%), linear-gradient(to right, #000 calc(50% - var(--rw-hero-pattern-clear) - var(--rw-space-16)), transparent calc(50% - var(--rw-hero-pattern-clear)), transparent calc(50% + var(--rw-hero-pattern-clear)), #000 calc(50% + var(--rw-hero-pattern-clear) + var(--rw-space-16)));",
    "  mask-composite: intersect;",
    "}",
    "@utility band-glow {",
    "  background-image: radial-gradient(60% 120% at 50% 0%, var(--rw-color-glow-brand-on-inverse), transparent 70%);",
    "}",
    "@utility cta-glow {",
    "  background-image: radial-gradient(70% 120% at 50% 0%, var(--rw-color-glow-brand-on-inverse), transparent 60%), radial-gradient(40% 60% at 90% 100%, var(--rw-color-glow-teal-on-inverse), transparent 70%);",
    "}",
    "@utility plan-glow {",
    "  background-image: linear-gradient(180deg, var(--rw-color-brand-subtle), var(--rw-color-surface) 40%);",
    "}",
    "@utility pattern-dots {",
    "  background-image: radial-gradient(var(--rw-color-pattern-dot) var(--rw-pattern-dot-size), transparent calc(var(--rw-pattern-dot-size) * 1.2));",
    "  background-size: var(--rw-pattern-dots-spacing) var(--rw-pattern-dots-spacing);",
    "}",
    "@utility pattern-grid {",
    "  background-image:",
    "    linear-gradient(var(--rw-color-pattern) 1px, transparent 1px),",
    "    linear-gradient(90deg, var(--rw-color-pattern) 1px, transparent 1px);",
    "  background-size: var(--rw-pattern-grid-spacing) var(--rw-pattern-grid-spacing);",
    "}",
    "/* The optional pattern on a dark band (CtaBand, StatsBand), the same in both themes. */",
    "@utility band-pattern-grid {",
    "  background-image:",
    "    linear-gradient(var(--rw-color-pattern-line-on-inverse) 1px, transparent 1px),",
    "    linear-gradient(90deg, var(--rw-color-pattern-line-on-inverse) 1px, transparent 1px);",
    "  background-size: var(--rw-pattern-grid-spacing) var(--rw-pattern-grid-spacing);",
    "}",
    "@utility band-pattern-dots {",
    "  background-image: radial-gradient(var(--rw-color-pattern-dot-on-inverse) var(--rw-pattern-dot-size), transparent calc(var(--rw-pattern-dot-size) * 1.2));",
    "  background-size: var(--rw-pattern-dots-spacing) var(--rw-pattern-dots-spacing);",
    "}",
    "/* Fades a pattern out from the top centre. */",
    "@utility fade-mask {",
    "  mask-image: radial-gradient(ellipse at 50% 0%, #000 30%, transparent 75%);",
    "}",
    "/* The product in a hero leans back; the stage gives it depth. */",
    "@utility hero-stage {",
    "  perspective: var(--rw-hero-perspective);",
    "}",
    "@utility hero-tilt {",
    "  transform: rotateX(var(--rw-hero-tilt));",
    "  transform-origin: 50% 0;",
    "}",
    "/* The corner mark of a tool that holds variants. */",
    "@utility flyout-mark {",
    "  &::after {",
    '    content: "";',
    "    position: absolute;",
    "    right: var(--rw-space-1);",
    "    bottom: var(--rw-space-1);",
    "    border-style: solid;",
    "    border-width: 0 0 var(--rw-space-1) var(--rw-space-1);",
    "    border-color: transparent transparent currentcolor;",
    "  }",
    "}",
    "/* A tree row's indent, one step a level; the row sets --depth. */",
    "@utility pl-depth {",
    "  padding-left: calc(var(--rw-space-1) + var(--depth, 0) * var(--rw-space-5));",
    "}",
    "/* A dashed line in the text colour, as a cable or a boundary is drawn. */",
    "@utility line-dashed {",
    "  border-top: var(--rw-canvas-line-weight) dashed currentcolor;",
    "}",
    "/* Room for a finger across a divider, without widening it. */",
    "@utility splitter-area {",
    "  @media (pointer: coarse) {",
    "    &::before {",
    '      content: "";',
    "      position: absolute;",
    "      top: 50%;",
    "      left: 50%;",
    "      width: max(100%, var(--rw-target-touch));",
    "      height: max(100%, var(--rw-target-touch));",
    "      translate: -50% -50%;",
    "    }",
    "  }",
    "}",
    "",
    "/* The top-down sheen on solid buttons, drawn to the border box. */",
    "@utility sheen {",
    "  background-image: linear-gradient(180deg, var(--rw-color-sheen), transparent);",
    "  background-origin: border-box;",
    "  background-repeat: no-repeat;",
    "}",
    "/* The sheen of a hovered primary button: none in dark. */",
    "@utility sheen-hover {",
    "  background-image: linear-gradient(180deg, var(--rw-color-sheen-hover), transparent);",
    "}",
    "/* The glow behind the sign-in panel. */",
    "@utility auth-glow {",
    "  background-image: radial-gradient(80% 60% at 70% 0%, var(--rw-color-glow-brand-on-inverse), transparent 70%), radial-gradient(50% 45% at 100% 100%, var(--rw-color-glow-teal-on-inverse), transparent 70%), radial-gradient(30% 25% at 10% 8%, var(--rw-color-glow-sun-on-inverse), transparent 70%);",
    "}",
    "/* On color-surface-inverse and color-bg-inverse: every focus ring inside follows. */",
    "@utility focus-on-inverse {",
    "  --rw-color-focus-ring: var(--rw-color-focus-ring-on-inverse);",
    "}",
    "@utility focus-on-band {",
    "  --rw-color-focus-ring: var(--rw-color-focus-ring-on-band);",
    "}",
    "/* Inside a hero, the ring is drawn over the glows. */",
    "@utility focus-on-glow {",
    "  --rw-color-focus-ring: var(--rw-color-focus-ring-on-glow);",
    "}",
    "/* Room to hit round a smaller control, without changing how it looks: 24px, and 44px on touch. */",
    "@utility touch-area {",
    "  position: relative;",
    "  &::before {",
    '    content: "";',
    "    position: absolute;",
    "    top: 50%;",
    "    left: 50%;",
    "    width: max(100%, var(--rw-target-compact));",
    "    height: max(100%, var(--rw-target-compact));",
    "    translate: -50% -50%;",
    "    @media (pointer: coarse) {",
    "      width: max(100%, var(--rw-target-touch));",
    "      height: max(100%, var(--rw-target-touch));",
    "    }",
    "  }",
    "}",
    "/* The same, upwards and downwards only: for controls that touch side by side. */",
    "@utility touch-area-y {",
    "  position: relative;",
    "  &::before {",
    '    content: "";',
    "    position: absolute;",
    "    inset-inline: 0;",
    "    top: 50%;",
    "    height: max(100%, var(--rw-target-compact));",
    "    translate: 0 -50%;",
    "    @media (pointer: coarse) {",
    "      height: max(100%, var(--rw-target-touch));",
    "    }",
    "  }",
    "}",
    "/* 24px only: for a control that grows by itself on touch, or is not shown there. */",
    "@utility hit-area {",
    "  position: relative;",
    "  &::before {",
    '    content: "";',
    "    position: absolute;",
    "    top: 50%;",
    "    left: 50%;",
    "    width: max(100%, var(--rw-target-compact));",
    "    height: max(100%, var(--rw-target-compact));",
    "    translate: -50% -50%;",
    "  }",
    "}",
    "/* Loops slow down, and entrances only fade, under prefers-reduced-motion. */",
    "@utility animation-reduced {",
    "  animation-duration: var(--rw-duration-spinner-reduced);",
    "}",
    "@utility animation-fade-only {",
    "  animation-name: rw-enter-fade;",
    "}",
    "/* A control changing state: colour and shadow fade, a press is instant. */",
    "@utility transition-control {",
    "  transition-property: background-color, border-color, box-shadow, color, translate;",
    "  transition-duration: var(--rw-duration-fast), var(--rw-duration-fast), var(--rw-duration-fast), var(--rw-duration-fast), var(--rw-duration-instant);",
    "  transition-timing-function: var(--rw-ease-standard);",
    "}",
    "/* A card lifting on hover. */",
    "@utility transition-lift {",
    "  transition-property: border-color, box-shadow, translate;",
    "  transition-duration: var(--rw-duration-base);",
    "  transition-timing-function: var(--rw-ease-standard);",
    "}",
    "/* An open ring in the text colour, for a spinner. */",
    "@utility spinner-ring {",
    "  border: var(--rw-space-0-5) solid currentcolor;",
    "  border-right-color: transparent;",
    "  border-radius: var(--rw-radius-full);",
    "}",
    "/* The loading ring: a quiet track with a brand arc. */",
    "@utility spinner-track {",
    "  border: var(--rw-space-0-5) solid var(--rw-color-border-strong);",
    "  border-top-color: var(--rw-color-brand);",
    "  border-radius: var(--rw-radius-full);",
    "}",
    "/* A check, dash or dot springing into its box. */",
    "@utility choice-glyph {",
    "  opacity: 0;",
    "  scale: var(--rw-motion-check-scale);",
    "  transition: opacity var(--rw-duration-fast), scale var(--rw-duration-base) var(--rw-ease-spring);",
    "}",
    "@utility choice-glyph-on {",
    "  opacity: 1;",
    "  scale: 1;",
    "}",
    "/* An empty CheckboxMark, whose row is hovered or is the active option. */",
    "@utility choice-in-row {",
    "  @media (hover: hover) {",
    "    :hover > & {",
    "      border-color: var(--rw-color-text-muted);",
    "    }",
    "  }",
    "  [data-active] > & {",
    "    border-color: var(--rw-color-text-muted);",
    "  }",
    "}",
    "/* A switch's thumb sliding along its track. */",
    "@utility transition-thumb {",
    "  transition: translate var(--rw-duration-base) var(--rw-ease-spring), background-color var(--rw-duration-base) var(--rw-ease-standard);",
    "}",
    "/* The focus ring for an element that shows its child's or sibling's focus. */",
    "@utility focus-outline {",
    "  outline: var(--rw-space-0-5) solid var(--rw-color-focus-ring);",
    "  outline-offset: var(--rw-space-0-5);",
    "}",
    "/* The focus ring drawn inside, where an outside one would be cut off. */",
    "@utility focus-inside {",
    "  outline-offset: calc(var(--rw-space-0-5) * -1);",
    "}",
    "/* A floating panel grows from its trigger (Radix sets the origin). */",
    "@utility origin-floating {",
    "  transform-origin: var(--radix-popper-transform-origin, top left);",
    "}",
    "/* Bottom padding that clears a phone's home indicator. */",
    "@utility pb-safe {",
    "  padding-bottom: max(var(--rw-space-4), env(safe-area-inset-bottom));",
    "}",
    "/* A head over the whole window: clear of a phone's notch and rounded corners. */",
    "@utility pt-safe {",
    "  padding-top: max(var(--rw-space-3), env(safe-area-inset-top));",
    "}",
    "@utility px-safe {",
    "  padding-left: max(var(--rw-space-4), env(safe-area-inset-left));",
    "  padding-right: max(var(--rw-space-4), env(safe-area-inset-right));",
    "}",
    "/* Pinned to the top right of the whole window, inside the safe area. */",
    "@utility top-safe {",
    "  top: max(var(--rw-space-3), env(safe-area-inset-top));",
    "}",
    "@utility right-safe {",
    "  right: max(var(--rw-space-3), env(safe-area-inset-right));",
    "}",
    "/* A canvas over the whole window: its tools move in by the safe area. */",
    "@utility canvas-insets-safe {",
    "  --canvas-inset-left: env(safe-area-inset-left);",
    "  --canvas-inset-right: env(safe-area-inset-right);",
    "  --canvas-inset-bottom: env(safe-area-inset-bottom);",
    "}",
    "/* A pinned table column: a line and a shadow on its right edge only. */",
    "@utility pin-edge {",
    "  box-shadow: inset -1px 0 0 var(--rw-color-border), var(--rw-shadow-sm);",
    "  clip-path: inset(0 calc(var(--rw-space-4) * -1) 0 0);",
    "}",
    "/* A chosen row's tint on a pinned cell: it lets light through in the dark theme, so it lies on the surface. */",
    "@utility pin-tint {",
    "  background-color: var(--rw-color-surface);",
    "  background-image: linear-gradient(var(--rw-color-brand-subtle), var(--rw-color-brand-subtle));",
    "}",
    "@utility scrollbar-none {",
    "  scrollbar-width: none;",
    "  &::-webkit-scrollbar { display: none; }",
    "}",
    "",
    "@layer base {",
    "  /* A bare `border` or `divide-y` draws a hairline, not a line in the text colour. */",
    "  *, ::before, ::after {",
    "    border-color: var(--rw-color-border);",
    "  }",
    "  /* Thin, token-coloured scrollbars inside the page; color-scheme handles the page's own. */",
    "  :where(body, body *) {",
    "    scrollbar-width: thin;",
    "    scrollbar-color: var(--rw-color-scrollbar-thumb) transparent;",
    "  }",
    "  /* For browsers without the two properties above. */",
    "  :where(body, body *)::-webkit-scrollbar {",
    "    width: var(--rw-scrollbar-size);",
    "    height: var(--rw-scrollbar-size);",
    "    background: transparent;",
    "  }",
    "  :where(body, body *)::-webkit-scrollbar-track, :where(body, body *)::-webkit-scrollbar-corner {",
    "    background: transparent;",
    "  }",
    "  :where(body, body *)::-webkit-scrollbar-thumb {",
    "    border: var(--rw-scrollbar-thumb-inset) solid transparent;",
    "    border-radius: var(--rw-radius-full);",
    "    background: var(--rw-color-scrollbar-thumb) padding-box;",
    "  }",
    "  :where(body, body *)::-webkit-scrollbar-thumb:hover {",
    "    background-color: var(--rw-color-scrollbar-thumb-hover);",
    "  }",
    "  html {",
    "    background-color: var(--rw-color-bg);",
    "    color: var(--rw-color-text);",
    "    font-family: var(--rw-font-sans);",
    "    font-size: var(--rw-font-size-md);",
    "    line-height: var(--rw-line-height-md);",
    '    font-feature-settings: "cv11" 1, "ss01" 1;',
    "    font-optical-sizing: auto;",
    "    -webkit-font-smoothing: antialiased;",
    "    -moz-osx-font-smoothing: grayscale;",
    "  }",
    "  h1, h2, h3, h4, h5, h6 {",
    '    font-feature-settings: "ss01" 1;',
    "  }",
    "  code, kbd, samp, pre {",
    "    font-family: var(--rw-font-mono);",
    "  }",
    "  a {",
    "    color: var(--rw-color-brand-text);",
    "    text-underline-offset: var(--rw-space-0-5);",
    "  }",
    "  a:hover {",
    "    text-decoration-line: underline;",
    "  }",
    "  code {",
    "    border-radius: var(--rw-radius-xs);",
    "    background-color: var(--rw-color-bg-muted);",
    "    padding: var(--rw-code-padding-y) var(--rw-space-1);",
    "    font-size: var(--rw-code-font-scale);",
    "    color: var(--rw-color-text-strong);",
    "  }",
    "  pre code {",
    "    background-color: transparent;",
    "    padding: 0;",
    "    font-size: inherit;",
    "  }",
    "  :focus-visible {",
    "    outline: var(--rw-space-0-5) solid var(--rw-color-focus-ring);",
    "    outline-offset: var(--rw-space-0-5);",
    "  }",
    '  :disabled, [aria-disabled="true"] {',
    "    cursor: not-allowed;",
    "  }",
    "}",
    "",
  ].join("\n");
}

// ─── theme-names.generated.ts (for tailwind-merge in cn()) ─────────────────

/**
 * The names theme.css defines, per Tailwind namespace, read back from the
 * generated CSS so the two cannot drift. Without them tailwind-merge can't
 * tell text-md (a size) from text-muted (a colour) and would drop one.
 */
export function themeNamesTs(theme: string): string {
  const names = (...namespaces: string[]): string[] => [
    ...new Set(
      namespaces.flatMap((ns) =>
        [...theme.matchAll(new RegExp(`^  --${ns}-([a-z0-9_-]+):`, "gm"))]
          .map((x) => (x[1] ?? "").replace("_", "."))
          .filter((n) => !n.includes("--")),
      ),
    ),
  ];
  const value = {
    color: names("color", "background-color", "text-color", "border-color"),
    text: names("text").filter((n) => !/^(color|underline-offset)-/.test(n)),
    spacing: names("spacing"),
    radius: names("radius"),
    shadow: names("shadow"),
    blur: names("blur"),
    font: names("font").filter((n) => !n.startsWith("weight-")),
    "font-weight": names("font-weight"),
    leading: names("leading"),
    tracking: names("tracking"),
    breakpoint: names("breakpoint"),
    container: names("container"),
    ease: names("ease"),
    animate: names("animate"),
    duration: names("transition-duration"),
    zIndex: names("z-index"),
  };
  return [
    `// ${NOTICE}`,
    "",
    "/** Theme names per Tailwind namespace, for tailwind-merge. */",
    `export const themeNames = ${JSON.stringify(value, null, 2)} as const;`,
    "",
  ].join("\n");
}

// ─── tokens.generated.js (for the lint rule) ────────────────────────────────

function lintTokensJs(m: Model): string {
  const list = (name: string, values: string[]) =>
    `export const ${name} = ${JSON.stringify(values, null, 2)};\n`;
  return [
    `// ${NOTICE}`,
    "",
    list(
      "spacingSteps",
      m.family("spacing").map((t) => spaceKey(t.name).replace("_", ".")),
    ),
    list(
      "componentTokens",
      [...m.family("component"), ...m.family("effect")].map((t) => t.name),
    ),
  ].join("\n");
}

// ─── CLI ────────────────────────────────────────────────────────────────────

export function generateAll(): Record<keyof typeof OUTPUTS, string> {
  const source = toDtcg(readBundle());
  const m = loadModel(source);
  const theme = themeCss(m);
  return {
    tokensJson: `${JSON.stringify(source, null, 2)}\n`,
    tokensCss: tokensCss(m),
    tokensTs: tokensTs(m),
    themeCss: theme,
    themeNamesTs: themeNamesTs(theme),
    lintTokensJs: lintTokensJs(m),
  };
}

function main(): void {
  const check = process.argv.includes("--check");
  const { version } = readPin();
  const found = readBundle().version;
  if (found !== version) {
    console.error(
      `design/web-ds.json names version ${version}, but design/web-ds/ holds ${found}. Run pnpm design:import.`,
    );
    process.exit(1);
  }
  const generated = generateAll();
  const stale: string[] = [];
  for (const key of Object.keys(OUTPUTS) as (keyof typeof OUTPUTS)[]) {
    const path = OUTPUTS[key];
    const rel = relative(join(PACKAGE_ROOT, "..", ".."), path);
    if (check) {
      let current = "";
      try {
        current = readFileSync(path, "utf8");
      } catch {
        // missing counts as stale
      }
      if (current !== generated[key]) stale.push(rel);
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, generated[key]);
      console.log(`wrote ${rel}`);
    }
  }
  if (stale.length > 0) {
    console.error(`Out of date (run pnpm tokens): ${stale.join(", ")}`);
    process.exit(1);
  }
  if (check) console.log("Generated token files are up to date.");
}

if (import.meta.main) main();
