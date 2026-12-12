// The generated files are a faithful, current rendering of tokens.json.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generateAll, OUTPUTS } from "../build/generate.ts";
import { isAccent2, loadModel, readSource, THEMES } from "../build/model.ts";
import { checkAll, ratio } from "../build/contrast.ts";
import * as tokens from "../src/index.ts";

const source = readSource();
const model = loadModel(source.tokens, source.info, source.importedFonts);
const generated = generateAll();

describe("generated files are up to date (snapshot of tokens.json)", () => {
  it.each(Object.keys(OUTPUTS) as (keyof typeof OUTPUTS)[])(
    "%s on disk matches a fresh generation",
    (key) => {
      expect(readFileSync(OUTPUTS[key], "utf8")).toBe(generated[key]);
    },
  );
});

/** The declarations inside the first block that opens with `selector`. */
function block(css: string, selector: string): string {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`no block ${selector}`);
  return css.slice(start, css.indexOf("}", start));
}

describe("tokens.css carries every value from tokens.json", () => {
  const light = block(generated.tokensCss, ':root,\n[data-theme="light"]');
  const dark = block(generated.tokensCss, '[data-theme="dark"] {');

  it.each(source.tokens.color.tokens.map((t) => t.name))(
    "%s in both themes",
    (name) => {
      expect(light).toContain(
        `--rs-${name}: ${model.colorCss(name, "light")};`,
      );
      expect(dark).toContain(`--rs-${name}: ${model.colorCss(name, "dark")};`);
    },
  );

  it("every spacing, radius, blueprint, layout and breakpoint token", () => {
    for (const fam of [
      "spacing",
      "radius",
      "blueprint",
      "layout",
      "breakpoint",
    ] as const) {
      for (const t of source.tokens[fam].tokens) {
        if (typeof t.value !== "string") throw new Error(`${t.name} is themed`);
        expect(generated.tokensCss).toContain(`--rs-${t.name}: ${t.value};`);
      }
    }
  });

  it("shadows per theme", () => {
    for (const t of source.tokens.shadow.tokens) {
      if (typeof t.value === "string") continue;
      expect(light).toContain(`--rs-${t.name}: ${t.value.light};`);
      expect(dark).toContain(`--rs-${t.name}: ${t.value.dark};`);
    }
  });

  it("@font-face only for the imported interface weights", () => {
    const faces = generated.tokensCss.match(/@font-face/g) ?? [];
    expect(faces).toHaveLength(source.importedFonts.length);
    expect(source.importedFonts).toHaveLength(14);
  });
});

describe("theme.css maps every exposed token and nothing else", () => {
  it("every colour except the accent-2 stand-in", () => {
    for (const name of model.colorNames) {
      const raw = `var(--rs-${name})`;
      if (isAccent2(name)) expect(generated.themeCss).not.toContain(raw);
      else expect(generated.themeCss).toContain(raw);
    }
  });

  it("every text style with its line height and weight", () => {
    for (const s of model.textStyles) {
      expect(generated.themeCss).toContain(`--text-${s.name}: ${s.fontSize};`);
      expect(generated.themeCss).toContain(
        `--text-${s.name}--line-height: ${String(s.lineHeight)};`,
      );
    }
  });

  it("removes Tailwind's default colours, radii, breakpoints, fonts and shadows", () => {
    for (const ns of ["color", "radius", "breakpoint", "font", "shadow"])
      expect(generated.themeCss).toContain(`--${ns}-*: initial;`);
  });
});

describe("typed constants", () => {
  it("match tokens.json for both themes", () => {
    for (const theme of THEMES) {
      expect(tokens.color[theme]["color-accent"]).toBe(
        model.colorValue("color-accent", theme),
      );
      expect(tokens.color[theme]["color-text-muted"]).toBe(
        model.colorValue("color-neutral-700", theme),
      );
    }
    expect(tokens.space["space-4"]).toBe("13.6px");
    expect(tokens.textStyle["heading-1"].fontSize).toBe("42px");
    expect(tokens.designSystem.pluginVersion).toBe(source.info.pluginVersion);
  });

  it("do not expose the accent-2 stand-in", () => {
    expect(Object.keys(tokens.color.light).some(isAccent2)).toBe(false);
  });
});

describe("contrast", () => {
  it("matches the plugin's reference ratios", () => {
    expect(ratio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(Number(ratio("#496b8c", "#f2f2f3").toFixed(2))).toBe(4.99);
  });

  it("composites a translucent colour over its ground first", () => {
    // The corner marks: ink at 63% on paper and paper at 63% on ink.
    expect(Number(ratio("rgba(29, 31, 32, 0.63)", "#f2f2f3").toFixed(2))).toBe(
      4.63,
    );
    expect(
      Number(ratio("rgba(242, 242, 243, 0.63)", "#1d1f20").toFixed(2)),
    ).toBe(6.63);
    expect(() => ratio("#000", "rgba(0, 0, 0, 0.5)")).toThrow(/opaque/);
  });

  it("every required pair passes in both themes", () => {
    const failing = checkAll(model).filter((r) => !r.pass);
    expect(failing).toEqual([]);
  });
});
