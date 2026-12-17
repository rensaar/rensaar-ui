import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkAll, ratio } from "../build/contrast.ts";
import { generateAll, OUTPUTS } from "../build/generate.ts";
import { toDtcg } from "../build/dtcg.ts";
import { loadModel, THEMES } from "../build/model.ts";
import {
  type Bundle,
  type BundleToken,
  checksum,
  MARKS,
  PACKAGE_ROOT,
  readBundle,
  readPin,
  readRelease,
  REFERENCE,
  releaseProblems,
} from "../build/reference.ts";

const m = loadModel();
const out = generateAll();

/** Formatting only: 0.10 and 0.1, 0px and 0, a shadow's spread of 0 or none. */
const norm = (s: string): string =>
  s
    .replace(/\s+/g, " ")
    .replace(/(\.\d*?)0+(?=\D|$)/g, "$1")
    .replace(/\.(?=\D|$)/g, "")
    .replace(/(^|[\s(])0(px|em)\b/g, "$10")
    .replace(/((?:^|, )(?:inset )?(?:-?[\d.]+(?:px)? ){3})0 (?=rgba|#)/g, "$1")
    .trim();

describe("the pinned design system", () => {
  const css = readFileSync(join(REFERENCE, "tokens.css"), "utf8");

  it("is the version design/web-ds.json names, with no file changed", () => {
    const pin = readPin();
    expect(readBundle().version).toBe(pin.version);
    expect(checksum()).toBe(pin.sha256);
    // The files are the ones the design system says it published.
    expect(releaseProblems(REFERENCE)).toEqual([]);
    expect(readRelease().artifactVersion).toBe(pin.artifactVersion);
  });

  // The design system writes tokens.css itself, so this catches a value that
  // the conversion from its tokens.json got wrong.
  it("has the values we generate, in its own tokens.css", () => {
    const theirs = new Map<string, string>();
    for (const [, selector = "", body = ""] of css.matchAll(
      /([^{}]+)\{([^{}]*)\}/g,
    )) {
      const theme = selector.includes("dark") ? "dark" : "light";
      for (const [, name = "", value = ""] of body.matchAll(
        /--([a-z0-9-]+):\s*([^;]+);/g,
      ))
        theirs.set(`${theme} ${name}`, norm(value));
    }
    // It writes an alias as var(--other); compare the value it points to.
    for (const [key, value] of theirs) {
      const [theme = ""] = key.split(" ");
      const to = /^var\(--([a-z0-9-]+)\)$/.exec(value)?.[1];
      const target =
        to === undefined
          ? undefined
          : (theirs.get(`${theme} ${to}`) ?? theirs.get(`light ${to}`));
      if (target !== undefined) theirs.set(key, target);
    }
    const ours = new Map(
      m.tokens.flatMap((t) =>
        THEMES.map((theme) => [`${theme} ${t.name}`, norm(t.value[theme])]),
      ),
    );
    // It leaves a dark value out when it equals the light one.
    for (const key of ours.keys()) {
      const light = theirs.get(key.replace(/^dark /, "light "));
      if (!theirs.has(key) && light !== undefined) theirs.set(key, light);
    }
    expect(Object.fromEntries([...ours].sort())).toEqual(
      Object.fromEntries([...theirs].sort()),
    );
  });

  it("has the text styles we generate, in its own tokens.css", () => {
    for (const s of m.textStyles) {
      const rule =
        new RegExp(`\\.${s.name} \\{([^}]*)\\}`).exec(css)?.[1] ?? "";
      const of = (property: string) =>
        norm(new RegExp(`${property}:\\s*([^;]+)`).exec(rule)?.[1] ?? "0");
      expect(
        {
          size: of("font-size"),
          line: of("line-height"),
          weight: of("font-weight"),
          tracking: of("letter-spacing"),
        },
        s.name,
      ).toEqual({
        size: `${String(s.fontSize)}px`,
        line: `${String(s.lineHeight)}px`,
        weight: String(s.fontWeight),
        tracking: s.tracking === 0 ? "0" : norm(`${String(s.tracking)}em`),
      });
    }
  });

  it("names the marks this package ships", () => {
    const marks = join(REFERENCE, "assets", "brand-mark");
    for (const name of readdirSync(marks))
      expect(readFileSync(join(MARKS, name), "utf8"), name).toBe(
        readFileSync(join(marks, name), "utf8"),
      );
  });
});

describe("the conversion", () => {
  const bundle = (color: BundleToken[]): Bundle => ({
    name: "Test",
    version: "1.0",
    color: { tokens: color },
    type: { fonts: [], families: {}, groups: [] },
  });
  const ramp = { name: "brand-600", value: "#1f6db9" };

  it("turns a link to a ramp step into an alias, per theme", () => {
    const [, brand] = loadModel(
      toDtcg(
        bundle([
          ramp,
          {
            name: "color-brand",
            value: { light: "#1f6db9", dark: "rgba(0, 0, 0, 0.50)" },
            ref: { light: "brand-600" },
          },
        ]),
      ),
    ).tokens;
    expect(brand?.alias).toEqual({ light: "brand-600", dark: undefined });
    expect(brand?.value).toEqual({
      light: "#1f6db9",
      dark: "rgba(0, 0, 0, 0.5)",
    });
  });

  it("keeps a list of plain numbers, such as a map line's dashes", () => {
    const dashes = { name: "map-dash-x", value: "4 1.5 1 1.5" };
    const model = loadModel(
      toDtcg({ ...bundle([]), effect: { tokens: [dashes] } }),
    );
    expect(model.byName.get("map-dash-x")?.value.light).toBe("4 1.5 1 1.5");
  });

  it("turns the design system's {token} into an alias of that token", () => {
    const border = { name: "color-border", value: "#dbdee3" };
    const elevated = {
      name: "color-border-elevated",
      value: { light: "{color-border}", dark: "rgba(0, 0, 0, 0)" },
    };
    const model = loadModel(toDtcg(bundle([border, elevated])));
    expect(model.byName.get("color-border-elevated")).toMatchObject({
      value: { light: "#dbdee3", dark: "rgba(0, 0, 0, 0)" },
      alias: { light: "color-border", dark: undefined },
    });
    expect(() =>
      toDtcg(bundle([border, { name: "color-x", value: "{color-nope}" }])),
    ).toThrow("is not a colour token");
  });

  it("refuses a link whose values differ, and a value or list it can't read", () => {
    const brand = (value: string): BundleToken => ({
      name: "color-brand",
      value,
      ref: { light: "brand-600" },
    });
    expect(() => toDtcg(bundle([ramp, brand("#000000")]))).toThrow("is not");
    expect(() =>
      toDtcg(bundle([{ name: "a", value: "oklch(0 0 0)" }])),
    ).toThrow("can read");
    expect(() => toDtcg({ ...bundle([]), blur: { tokens: [] } })).toThrow(
      "new list",
    );
  });
});

describe("the token file", () => {
  it("points at its own tier or a lower one, never up and never in a loop", () => {
    const black = { colorSpace: "srgb", components: [0, 0, 0], hex: "#000000" };
    const file = (a: unknown, c: unknown) => ({
      $extensions: { "com.rensaar.design-system": {} },
      primitive: {
        color: { a: { $type: "color", $value: a } },
        fontFamily: { $extensions: { "com.rensaar.faces": [] } },
      },
      semantic: {
        color: {
          b: { $type: "color", $value: "{primitive.color.a}" },
          c: { $type: "color", $value: c },
        },
        text: {},
      },
      component: {},
    });
    const c = loadModel(file(black, "{semantic.color.b}")).byName.get("c");
    expect(c?.value.light).toBe("#000000");
    expect(c?.alias.light).toBe("b");
    expect(() => loadModel(file("{semantic.color.b}", black))).toThrow(
      "may not point up",
    );
    expect(() => loadModel(file(black, "{semantic.color.c}"))).toThrow(
      "a loop of aliases: c → c",
    );
    expect(() => loadModel(file("{primitive.color.x}", black))).toThrow(
      "not a token",
    );
  });
});

describe("generated files", () => {
  it("are up to date", () => {
    for (const key of Object.keys(OUTPUTS) as (keyof typeof OUTPUTS)[])
      expect(readFileSync(OUTPUTS[key], "utf8"), OUTPUTS[key]).toBe(out[key]);
  });

  it("only name variables that exist", () => {
    // Tokens, and the few a utility declares for itself (hero-settle).
    const declared = new Set(
      [out.tokensCss, out.themeCss].flatMap((css) =>
        [...css.matchAll(/^\s+(--rw-[a-z0-9-]+):/gm)].map((x) => x[1]),
      ),
    );
    for (const css of [out.tokensCss, out.themeCss])
      for (const [, name] of css.matchAll(/var\((--rw-[a-z0-9-]+)\)/g))
        expect(declared, name).toContain(name);
  });

  it("load fonts that exist", () => {
    const files = [...out.tokensCss.matchAll(/url\("\.\.\/([^"]+)"\)/g)];
    expect(files).toHaveLength(m.fontFaces.length);
    for (const [, file = ""] of files)
      expect(existsSync(join(PACKAGE_ROOT, "src", file)), file).toBe(true);
  });

  it("draw the gradients and patterns as the design system's bundle.css does", () => {
    // Our utility, and the rule in bundle.css it is copied from.
    const RECIPES = {
      "hero-backdrop": ".rw-hero-backdrop",
      "hero-glow-brand": ".rw-hero-glow--brand",
      "hero-glow-teal": ".rw-hero-glow--teal",
      "hero-glow-sun": ".rw-hero-glow--sun",
      "hero-settle": ".rw-hero-backdrop--settle",
      "hero-pattern": ".rw-hero-pattern",
      "band-glow": ".rw-section--inverse::before",
      "cta-glow": ".rw-cta-band::before",
      "auth-glow": ".rw-auth-glow",
      "plan-glow": ".rw-price-card.is-featured",
      "pattern-dots": ".rw-pattern-dots",
      "pattern-grid": ".rw-pattern-grid",
      "band-pattern-grid": ".rw-band-pattern--grid",
      "band-pattern-dots": ".rw-band-pattern--dots",
      "fade-mask": ".rw-fade-mask",
      "canvas-dots": ".rw-canvas",
      sheen: ".rw-btn--primary",
      "sheen-hover": ".rw-btn--primary:hover",
    };
    const PROPERTIES = [
      "background-image",
      "background-size",
      "mask-image",
      "mask-composite",
      "left",
      "top",
      "width",
      "height",
      "--hero-settle",
      "--hero-pattern-clear",
    ];
    const bundleCss = readFileSync(
      join(REFERENCE, "components/bundle.css"),
      "utf8",
    );
    const declarations = (body: string) =>
      new Map(
        body
          .split(";")
          .map((d) => /^\s*([a-z-]+)\s*:\s*([\s\S]+?)\s*$/.exec(d))
          .filter((d) => d !== null)
          .map(([, p = "", v = ""]) => [
            p.replace(/^--rw-/, "--"),
            v.replace(/\s+/g, " "),
          ]),
      );
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    for (const [utility, selector] of Object.entries(RECIPES)) {
      const ours = new RegExp(`@utility ${utility} \\{([^}]*)\\n\\}`).exec(
        out.themeCss,
      )?.[1];
      const theirs = new RegExp(
        `(?:^|\\n)${escape(selector)} \\{([^}]*)\\}`,
      ).exec(bundleCss)?.[1];
      expect(ours, utility).toBeDefined();
      expect(theirs, selector).toBeDefined();
      const a = declarations(ours ?? "");
      const b = declarations(theirs ?? "");
      for (const property of PROPERTIES.filter((p) => a.has(p)))
        expect(
          a.get(property)?.replaceAll("var(--rw-", "var(--"),
          `${utility} ${property}`,
        ).toBe(
          b.get(property) ??
            (property === "background-image" ? b.get("background") : undefined),
        );
    }
  });

  it("settle the hero's glows as the design system's bundle.css does", () => {
    const bundleCss = readFileSync(
      join(REFERENCE, "components/bundle.css"),
      "utf8",
    );
    const ours = out.themeCss.replaceAll("var(--rw-", "var(--");
    for (const glow of ["brand", "teal", "sun"]) {
      // The same starting offset.
      const keyframes = (css: string) =>
        new RegExp(
          `@keyframes rw-hero-settle-${glow} \\{ from \\{ ([^}]*) \\} \\}`,
        ).exec(css)?.[1];
      expect(keyframes(ours), glow).toBeDefined();
      expect(keyframes(ours), glow).toBe(keyframes(bundleCss));
      // The same share of the settle time, easing, once, held at both ends.
      const theirs = new RegExp(
        `\\.rw-hero-backdrop--settle \\.rw-hero-glow--${glow} \\{[^}]*?animation-duration: ([^;]+);`,
      ).exec(bundleCss)?.[1];
      const animation = new RegExp(
        `--animate-hero-settle-${glow}: rw-hero-settle-${glow} ([^;]+);`,
      ).exec(ours)?.[1];
      expect(animation, glow).toBe(
        `${theirs ?? "var(--hero-settle)"} var(--ease-drift) 1 both`,
      );
    }
    expect(bundleCss).toContain(
      ".rw-hero-backdrop--settle .rw-hero-glow { animation: var(--hero-settle) var(--ease-drift) 1 both; }",
    );
  });

  it("do not turn the colour ramps into utilities", () => {
    expect(out.themeCss).not.toMatch(/-color-(brand|neutral|success)-\d/);
    expect(out.themeCss).not.toMatch(/--color-(brand|neutral|success)-\d/);
  });
});

describe("contrast", () => {
  it("passes for every documented pair in both themes", () => {
    expect(checkAll(m).filter((r) => !r.pass)).toEqual([]);
  });

  // The table on the design system's MapStates card: the line against its
  // casing, then the better of the two against trees, soil and sand, and the
  // plain ground in light and dark.
  it.each([
    ["plot", 10.04, [5.76, 3.69, 8.54, 14.65, 11.7]],
    ["obstacle", 12.31, [7.06, 3.69, 8.54, 14.65, 14.34]],
    ["unmarked", 16.6, [9.52, 4.5, 8.54, 14.65, 19.34]],
    ["left-out", 7.09, [4.06, 3.69, 8.54, 14.65, 8.26]],
    ["selection", 12.35, [7.08, 3.69, 8.54, 14.65, 14.4]],
    ["defect", 9.45, [5.42, 3.69, 8.54, 14.65, 11.01]],
    ["previous", 9.77, [5.6, 3.69, 8.54, 14.65, 11.39]],
    ["link", 16.6, [9.52, 4.5, 8.54, 14.65, 19.34]],
  ])("of a map's %s is what the design system says", (use, cased, grounds) => {
    const of = (bg: string, theme = "light") =>
      checkAll(m).find(
        (r) => r.fg === `color-map-${use}` && r.bg === bg && r.theme === theme,
      )?.ratio;
    expect(of("color-map-casing")).toBeCloseTo(cased, 1);
    const [trees, soil, sand, light, dark] = grounds;
    expect(of("imagery-trees")).toBeCloseTo(trees ?? 0, 1);
    expect(of("imagery-soil")).toBeCloseTo(soil ?? 0, 1);
    expect(of("imagery-sand")).toBeCloseTo(sand ?? 0, 1);
    expect(of("color-map-ground")).toBeCloseTo(light ?? 0, 1);
    expect(of("color-map-ground", "dark")).toBeCloseTo(dark ?? 0, 1);
  });

  it("matches known WCAG ratios", () => {
    expect(ratio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(ratio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    // 50% black over white paints #808080.
    expect(ratio("rgba(0, 0, 0, 0.5)", "#ffffff")).toBeCloseTo(3.95, 2);
    // A stack is painted from the bottom up: 50% black, then 50% black again,
    // over white paints #404040, the same as one 75% layer.
    expect(
      ratio("#ffffff", "rgba(0, 0, 0, 0.5)", ["#ffffff", "rgba(0, 0, 0, 0.5)"]),
    ).toBeCloseTo(ratio("#ffffff", "rgba(0, 0, 0, 0.75)"), 2);
    expect(() => ratio("#000000", "#ffffff", ["rgba(0, 0, 0, 0.5)"])).toThrow(
      "not opaque",
    );
  });
});

describe("the brand book", () => {
  it("names only tokens and text styles that exist", () => {
    const m = loadModel();
    const known = new Set([
      ...m.tokens.map((t) => t.name),
      ...m.textStyles.map((t) => t.name),
      // The book calls the type ladder's display steps by their short names.
      ...m.textStyles.map((t) => t.name.replace(/^text-/, "")),
      ...m.family("typography").map((t) => t.name.replace(/^font-size-/, "")),
    ]);
    // CSS and HTML features, and the classes of the artifact's own stylesheet.
    const other =
      /^(?:rw-|aria-|prefers-|backdrop-|scrollbar-(?:width|color)$|max-width$|color-scheme$|data-theme$)/;
    // The rules, not the Roadmap: its version history names removed tokens.
    const [book = ""] = readFileSync(
      join(REFERENCE, "README.md"),
      "utf8",
    ).split(/^## Roadmap$/m);
    const named = [...book.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g)]
      .map((x) => x[1] ?? "")
      .filter((n) => !other.test(n));
    expect(named.length).toBeGreaterThan(80);
    expect([...new Set(named)].filter((n) => !known.has(n))).toEqual([]);
  });
});
