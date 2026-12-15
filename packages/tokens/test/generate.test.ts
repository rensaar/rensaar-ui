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
  REFERENCE,
} from "../build/reference.ts";

const m = loadModel();
const out = generateAll();

/** Formatting only: 0.10 and 0.1, 0px and 0. */
const norm = (s: string): string =>
  s
    .replace(/\s+/g, " ")
    .replace(/(\.\d*?)0+(?=\D|$)/g, "$1")
    .replace(/\.(?=\D|$)/g, "")
    .replace(/(^|[\s(])0(px|em)\b/g, "$10")
    .trim();

describe("the pinned design system", () => {
  const css = readFileSync(join(REFERENCE, "tokens.css"), "utf8");

  it("is the version design/web-ds.json names, with no file changed", () => {
    const pin = readPin();
    expect(readBundle().version).toBe(pin.version);
    expect(checksum()).toBe(pin.sha256);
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
  it("only points down a tier", () => {
    const bad = (value: string) => ({
      $extensions: { "com.rensaar.design-system": {} },
      primitive: {
        color: { a: { $type: "color", $value: value } },
        fontFamily: { $extensions: { "com.rensaar.faces": [] } },
      },
      semantic: {
        color: { b: { $type: "color", $value: "{primitive.color.a}" } },
        text: {},
      },
      component: {},
    });
    expect(() => loadModel(bad("{semantic.color.b}"))).toThrow("may not point");
    expect(() => loadModel(bad("{primitive.color.x}"))).toThrow("not a token");
  });
});

describe("generated files", () => {
  it("are up to date", () => {
    for (const key of Object.keys(OUTPUTS) as (keyof typeof OUTPUTS)[])
      expect(readFileSync(OUTPUTS[key], "utf8"), OUTPUTS[key]).toBe(out[key]);
  });

  it("only name variables that exist", () => {
    const declared = new Set(
      [...out.tokensCss.matchAll(/^\s+(--rw-[a-z0-9-]+):/gm)].map((x) => x[1]),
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

  it("do not turn the colour ramps into utilities", () => {
    expect(out.themeCss).not.toMatch(/-color-(brand|neutral|success)-\d/);
    expect(out.themeCss).not.toMatch(/--color-(brand|neutral|success)-\d/);
  });
});

describe("contrast", () => {
  it("passes for every documented pair in both themes", () => {
    expect(checkAll(m).filter((r) => !r.pass)).toEqual([]);
  });

  it("matches known WCAG ratios", () => {
    expect(ratio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(ratio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    // 50% black over white paints #808080.
    expect(ratio("rgba(0, 0, 0, 0.5)", "#ffffff")).toBeCloseTo(3.95, 2);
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
      /^(?:rw-|aria-|prefers-|backdrop-|scrollbar-(?:width|color)$|color-scheme$|data-theme$)/;
    const book = readFileSync(join(REFERENCE, "README.md"), "utf8");
    const named = [...book.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g)]
      .map((x) => x[1] ?? "")
      .filter((n) => !other.test(n));
    expect(named.length).toBeGreaterThan(80);
    expect([...new Set(named)].filter((n) => !known.has(n))).toEqual([]);
  });
});
