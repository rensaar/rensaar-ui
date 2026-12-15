import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  exports: Record<string, unknown>;
};
const components = readdirSync(join(root, "src", "components"));
const kebab = (s: string) => s.replace(/(?<!^)(?=[A-Z])/g, "-").toLowerCase();
const index = readFileSync(join(root, "src", "index.ts"), "utf8");

describe("package entries (ARCHITECTURE §8.1: root and subpath)", () => {
  it.each(components)("%s has its own subpath export", (name) => {
    expect(pkg.exports[`./${kebab(name)}`]).toEqual({
      types: `./dist/components/${name}/index.d.ts`,
      import: `./dist/components/${name}/index.js`,
    });
  });

  it.each(components)("%s is re-exported from the package root", (name) => {
    expect(index).toContain(`export * from "./components/${name}/index.ts";`);
  });

  it("keeps the marketing blocks in one subpath of their own, out of the root", () => {
    expect(pkg.exports["./marketing"]).toEqual({
      types: "./dist/marketing/index.d.ts",
      import: "./dist/marketing/index.js",
    });
    expect(index).not.toContain("marketing");
    const marketing = readFileSync(
      join(root, "src", "marketing", "index.ts"),
      "utf8",
    );
    for (const file of readdirSync(join(root, "src", "marketing")))
      if (/^[A-Z]\w*\.tsx$/.test(file))
        expect(marketing).toContain(`export * from "./${file}";`);
  });

  it("has Clerk's look in a subpath of its own, with no Clerk dependency", () => {
    expect(pkg.exports["./clerk"]).toEqual({
      types: "./dist/clerk/index.d.ts",
      import: "./dist/clerk/index.js",
    });
    expect(index).not.toContain("clerk");
    expect(JSON.stringify(pkg)).not.toContain("@clerk/");
  });

  it("has no subpath for a component that does not exist", () => {
    const subpaths = Object.keys(pkg.exports).filter(
      (k) =>
        ![".", "./marketing", "./clerk"].includes(k) &&
        !/\.(css|json)$/.test(k),
    );
    expect(subpaths.sort()).toEqual(
      components.map((c) => `./${kebab(c)}`).sort(),
    );
  });
});

/** Every source file of the library, without tests and stories. */
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    if (!/\.tsx?$/.test(e.name) || /\.(test|stories)\.tsx?$/.test(e.name))
      return [];
    return [p];
  });
}

describe('"use client" only where needed (ARCHITECTURE §8.1)', () => {
  const files = sources(join(root, "src")).map((p) => ({
    rel: p.slice(root.length + 1),
    text: readFileSync(p, "utf8"),
  }));
  // Hooks (React's or ours), context and Recharts, which doesn't say so itself
  // (ADR 0017), need the client.
  const CLIENT_ONLY = /\buse[A-Z]\w*\(|\bcreateContext\(|from "recharts"/;

  it.each(files.map((f) => [f.rel, f] as const))("%s", (_, f) => {
    const needsClient = CLIENT_ONLY.test(f.text);
    expect(
      f.text.startsWith('"use client";\n'),
      needsClient ? 'add "use client" on line 1' : 'remove "use client"',
    ).toBe(needsClient);
  });

  it("never imports from next/* or @clerk/*", () => {
    for (const f of files)
      expect(f.text, f.rel).not.toMatch(/from "(next|@clerk)\//);
  });
});
