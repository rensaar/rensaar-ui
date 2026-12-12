// The Tailwind theme carries only Rensaar tokens: off-brand utilities such as
// bg-blue-500 or rounded-xl produce no CSS, and the token utilities do.
import { compile } from "@tailwindcss/node";
import { beforeAll, describe, expect, it } from "vitest";

const PACKAGE_ROOT = new URL("..", import.meta.url).pathname;

let build: (candidates: string[]) => string;

beforeAll(async () => {
  const compiler = await compile(
    '@import "tailwindcss";\n@import "../theme.css";',
    { base: `${PACKAGE_ROOT}test`, onDependency: () => undefined },
  );
  build = (candidates) => compiler.build(candidates);
});

/** The utilities layer a single class name produces ("" when it produces none). */
const cssFor = (cls: string): string => {
  const out = build([cls]);
  const start = out.indexOf("@layer utilities {");
  if (start === -1) return "";
  const end = out.indexOf("\n}\n", start);
  return out.slice(start, end === -1 ? undefined : end);
};
const produces = (cls: string): boolean => cssFor(cls).includes(".");

describe("off-brand utilities do not exist", () => {
  it.each([
    "bg-blue-500",
    "text-red-600",
    "bg-white",
    "rounded-xl",
    "rounded-lg",
    "shadow-2xl",
    "font-sans",
    "text-xl",
    "md:p-2",
    "lg:p-2",
    "bg-accent-2",
    "leading-tight",
  ])("%s produces no CSS", (cls) => {
    expect(produces(cls)).toBe(false);
  });
});

describe("token utilities exist and point at the tokens", () => {
  it.each([
    ["bg-bg", "var(--rs-color-bg)"],
    ["text-ink", "var(--rs-color-text)"],
    ["text-muted", "var(--rs-color-text-muted)"],
    ["border-control", "var(--rs-color-border-control)"],
    ["border-divider", "var(--rs-color-divider)"],
    ["bg-accent-100", "var(--rs-color-accent-100)"],
    ["text-error", "var(--rs-color-error)"],
    ["bg-success-100", "var(--rs-color-success-100)"],
    ["bg-scrim", "var(--rs-color-scrim)"],
    ["font-heading", "var(--rs-font-heading)"],
    ["font-mono", "var(--rs-font-mono)"],
    ["rounded-code", "var(--rs-radius-sm)"],
    ["shadow-md", "var(--rs-shadow-md)"],
    ["min-h-touch", "var(--rs-target-touch)"],
    ["gap-gutter-desktop", "var(--rs-grid-gutter-desktop)"],
    ["p-4", "calc(var(--rs-space-1) * 4)"],
    ["px-margin-mobile", "var(--rs-page-margin-mobile)"],
    ["max-w-page", "1280px"],
    ["size-touch", "var(--rs-target-touch)"],
    ["size-mark", "var(--rs-blueprint-mark-size)"],
    ["-top-mark-offset", "var(--rs-blueprint-mark-offset)"],
    ["-left-mark-offset", "var(--rs-blueprint-mark-offset)"],
    ["w-mark-stroke", "var(--rs-blueprint-mark-stroke)"],
    ["bg-blueprint-mark", "var(--rs-color-blueprint-mark)"],
    ["font-semibold", "600"],
    ["tablet:text-heading-1-tablet", "36px"],
  ])("%s uses %s", (cls, expected) => {
    expect(cssFor(cls)).toContain(expected);
  });

  it("text styles carry size, line height, weight and tracking", () => {
    const css = cssFor("text-heading-1");
    expect(css).toContain("42px");
    expect(css).toContain("1.12");
    expect(css).toContain("600");
    expect(css).toContain("-0.015em");
  });

  it("only the design system's breakpoints exist", () => {
    expect(cssFor("tablet:p-2")).toContain("600px");
    expect(cssFor("desktop:p-2")).toContain("1024px");
  });

  it("container queries use the same two sizes", () => {
    expect(cssFor("@tablet:p-2")).toContain("600px");
  });

  it("the dark variant keys off data-theme", () => {
    expect(cssFor("dark:bg-surface")).toContain('data-theme="dark"');
  });
});

describe("base styles", () => {
  const base = (): string => build([]);
  it("themes focus, selection and disabled", () => {
    expect(base()).toContain(":focus-visible");
    expect(base()).toContain("::selection");
    expect(base()).toMatch(/:disabled[^{]*\{[^}]*opacity: 0\.45/);
  });
  it("loads the self-hosted fonts", () => {
    expect(base()).toContain('font-family: "Barlow Condensed"');
  });
});
