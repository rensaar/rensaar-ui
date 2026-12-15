import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkAll, ratio } from "../build/contrast.ts";
import { generateAll, OUTPUTS } from "../build/generate.ts";
import { loadModel, PACKAGE_ROOT } from "../build/model.ts";

const REFERENCE = join(PACKAGE_ROOT, "..", "..", "design", "web-ds-v3.1");
const m = loadModel();
const out = generateAll(m);

/** Formatting only: 0.10 and 0.1, 0px and 0, spaces after commas. */
const norm = (s: string): string =>
  s
    .replace(/\s+/g, " ")
    .replace(/(\.\d*?)0+(?=\D|$)/g, "$1")
    .replace(/\.(?=\D|$)/g, "")
    .replace(/(^|[\s(])0(px|em)\b/g, "$10")
    .trim();

const normAll = (v: unknown): unknown =>
  typeof v === "string"
    ? norm(v)
    : Array.isArray(v)
      ? v.map(normAll)
      : typeof v === "object" && v !== null
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, normAll(x)]))
        : v;

describe("the approved reference", () => {
  const changed = m.tokens.filter((t) => t.changed);

  it("differs from v3.2 only in these tokens", () => {
    expect(changed.map((t) => t.name)).toEqual([
      "color-border-control",
      "color-switch-track",
      "color-focus-ring",
      "color-focus-ring-on-inverse",
      "color-brand-mark",
      "color-brand-mark-inverse",
      "shadow-focus",
      "listbox-max-height",
      "details-label-width",
      "empty-art-width",
    ]);
    for (const t of changed) expect(t.changed?.why).not.toBe("");
  });

  it("is the artifact export, value for value, once those are put back", () => {
    interface List {
      tokens: { name: string; value: unknown }[];
    }
    const ours = JSON.parse(out.artifactJson) as Record<string, List>;
    for (const list of Object.values(ours)) {
      // Some groups are not token lists (fonts, notes).
      if (!Array.isArray(list.tokens)) continue;
      list.tokens = list.tokens.flatMap((t) => {
        const c = m.byName.get(t.name)?.changed;
        if (!c) return [t];
        return c.from === null ? [] : [{ ...t, value: c.from }];
      });
    }
    const reference = JSON.parse(
      readFileSync(join(REFERENCE, "tokens.json"), "utf8"),
    ) as unknown;
    expect(normAll(ours)).toEqual(normAll(reference));
  });

  it("declares the same CSS variables with the same values", () => {
    const parse = (css: string): Map<string, string> => {
      const found = new Map<string, string>();
      for (const [, selector = "", body = ""] of css.matchAll(
        /([^{}]+)\{([^{}]*)\}/g,
      )) {
        const scope = selector.includes("dark") ? "dark" : "light";
        for (const [, name = "", value = ""] of body.matchAll(
          /--([a-z0-9-]+):\s*([^;]+);/g,
        ))
          found.set(`${scope} ${name}`, norm(value));
      }
      // The reference leaves a dark value out when it equals the light one.
      for (const [key, value] of [...found]) {
        const dark = key.replace(/^light /, "dark ");
        if (!found.has(dark)) found.set(dark, value);
      }
      return found;
    };
    const ours = parse(out.artifactCss);
    const theirs = parse(readFileSync(join(REFERENCE, "tokens.css"), "utf8"));
    const names = new Set(changed.map((t) => t.name));
    const keep = (map: Map<string, string>) =>
      Object.fromEntries(
        [...map].filter(([k]) => !names.has(k.split(" ")[1] ?? "")).sort(),
      );
    expect(keep(ours)).toEqual(keep(theirs));
  });

  it("ships the reference's fonts and marks unchanged", () => {
    for (const f of m.fontFaces)
      expect(
        readFileSync(join(PACKAGE_ROOT, "src", f.file)).equals(
          readFileSync(join(REFERENCE, f.file)),
        ),
        f.file,
      ).toBe(true);
    for (const n of ["ink", "paper", "steel", "steel-light"]) {
      const file = `brand-mark/sun-mark-${n}.svg`;
      expect(readFileSync(join(PACKAGE_ROOT, "src", file), "utf8")).toBe(
        readFileSync(join(REFERENCE, "assets", file), "utf8"),
      );
    }
  });
});

describe("the source", () => {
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
    // CSS features, and the classes of the artifact's own stylesheet.
    const other =
      /^(?:rw-|aria-|prefers-|backdrop-|scrollbar-(?:width|color)$|color-scheme$)/;
    const book = readFileSync(
      join(PACKAGE_ROOT, "..", "..", "docs", "brand-book.md"),
      "utf8",
    );
    const named = [...book.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g)]
      .map((x) => x[1] ?? "")
      .filter((n) => !other.test(n));
    expect(named.length).toBeGreaterThan(80);
    expect([...new Set(named)].filter((n) => !known.has(n))).toEqual([]);
  });
});
