// The Tailwind theme carries only Rensaar tokens: utilities outside the design
// system, and the raw colour ramps, produce no CSS; the token utilities do.
import { compile } from "@tailwindcss/node";
import { beforeAll, describe, expect, it } from "vitest";
import { cn } from "../src/lib/cn.ts";

const PACKAGE_ROOT = new URL("..", import.meta.url).pathname;

let build: (candidates: string[]) => string;

beforeAll(async () => {
  const compiler = await compile(
    '@import "tailwindcss";\n@import "../theme.css";',
    { base: `${PACKAGE_ROOT}test`, onDependency: () => undefined },
  );
  build = (candidates) => compiler.build(candidates);
});

/**
 * The rules a single class name produces ("" when it produces none). The
 * compiler keeps what it built for earlier names, so take only the rules that name it.
 */
const cssFor = (cls: string): string => {
  const out = build([cls]);
  const start = out.indexOf("@layer utilities {");
  if (start === -1) return "";
  // CSS puts a backslash before each sign: "dark\\:bg-surface".
  const own = RegExp(`\\.${cls.replace(/[^\w-]/g, "\\\\\\$&")}(?![\\w-])`);
  return out
    .slice(start, out.indexOf("\n}\n", start))
    .split(/\n(?= {2}[^\s}])/)
    .filter((rule) => own.test(rule))
    .join("\n");
};
const produces = (cls: string): boolean => cssFor(cls) !== "";

describe("utilities outside the design system do not exist", () => {
  it.each([
    "bg-blue-500",
    "text-red-600",
    "bg-white",
    "bg-brand-600",
    "text-neutral-500",
    "md:p-2",
    "lg:p-2",
    "p-7",
    "p-9",
    "w-11",
    "leading-snug",
    "font-bold",
    "ease-in-out",
    "backdrop-blur-md",
  ])("%s produces no CSS", (cls) => {
    expect(produces(cls)).toBe(false);
  });
});

describe("token utilities exist and point at the tokens", () => {
  it.each([
    ["bg-default", "var(--rw-color-bg)"],
    ["bg-subtle", "var(--rw-color-bg-subtle)"],
    ["bg-muted", "var(--rw-color-bg-muted)"],
    ["bg-inverse", "var(--rw-color-bg-inverse)"],
    ["text-default", "var(--rw-color-text)"],
    ["text-strong", "var(--rw-color-text-strong)"],
    ["text-muted", "var(--rw-color-text-muted)"],
    ["placeholder:text-placeholder", "var(--rw-color-text-placeholder)"],
    ["border-default", "var(--rw-color-border)"],
    ["border-strong", "var(--rw-color-border-strong)"],
    ["border-field", "var(--rw-color-border-field)"],
    ["border-control", "var(--rw-color-border-control)"],
    ["divide-default", "var(--rw-color-border)"],
    ["bg-surface", "var(--rw-color-surface)"],
    ["bg-surface-raised", "var(--rw-color-surface-raised)"],
    ["bg-surface-overlay", "var(--rw-color-surface-overlay)"],
    ["bg-brand", "var(--rw-color-brand)"],
    ["text-brand-text", "var(--rw-color-brand-text)"],
    ["bg-danger-subtle", "var(--rw-color-danger-subtle)"],
    ["border-danger-border", "var(--rw-color-danger-border)"],
    ["fill-chart-1", "var(--rw-color-chart-1)"],
    ["stroke-illo-line", "var(--rw-color-illo-line)"],
    ["bg-avatar-1", "var(--rw-color-avatar-1)"],
    ["outline-focus-ring", "var(--rw-color-focus-ring)"],
    ["text-lead", "20px"],
    ["text-table-head", "12px"],
    ["text-sm", "13px"],
    ["text-md", "14px"],
    ["font-sans", "var(--rw-font-sans)"],
    ["font-display", "var(--rw-font-display)"],
    ["font-mono", "var(--rw-font-mono)"],
    ["font-medium", "var(--rw-font-weight-medium)"],
    ["rounded-md", "var(--rw-radius-md)"],
    ["shadow-md", "var(--rw-shadow-md)"],
    ["shadow-lg", "var(--rw-shadow-lg)"],
    ["shadow-button-primary", "var(--rw-shadow-button-primary)"],
    ["p-4", "var(--rw-space-4)"],
    ["gap-2", "var(--rw-space-2)"],
    ["gap-2.5", "var(--rw-space-2-5)"],
    ["mt-0.5", "var(--rw-space-0-5)"],
    ["-mt-1", "var(--rw-space-1)"],
    ["p-0", "0px"],
    ["h-control-md", "var(--rw-control-md)"],
    ["size-icon-md", "var(--rw-icon-md)"],
    ["size-avatar-lg", "var(--rw-avatar-lg)"],
    ["min-h-touch", "var(--rw-target-touch)"],
    ["size-target-compact", "var(--rw-target-compact)"],
    ["px-button-padding-md", "var(--rw-button-padding-md)"],
    ["max-w-dialog-width-md", "var(--rw-dialog-width-md)"],
    ["gap-field-gap", "var(--rw-field-gap)"],
    ["gap-gutter-desktop", "var(--rw-grid-gutter-desktop)"],
    ["px-margin-mobile", "var(--rw-page-margin-mobile)"],
    ["max-w-app", "var(--rw-container-app)"],
    ["max-w-lead", "var(--rw-measure-lead)"],
    ["duration-base", "var(--rw-duration-base)"],
    ["ease-enter", "var(--rw-ease-enter)"],
    ["z-modal", "var(--rw-z-modal)"],
    ["backdrop-blur-scrim", "var(--rw-blur-scrim)"],
    ["glass", "var(--rw-color-surface-glass)"],
    ["glass-float", "var(--rw-shadow-glass-float)"],
    ["glass-strong", "var(--rw-color-surface-glass-strong)"],
    ["from-sheen", "var(--rw-color-sheen)"],
    ["sheen-hover", "var(--rw-color-sheen-hover)"],
    ["focus-on-inverse", "var(--rw-color-focus-ring-on-inverse)"],
    ["focus-on-band", "var(--rw-color-focus-ring-on-band)"],
    ["hit-area", "var(--rw-target-compact)"],
  ])("%s uses %s", (cls, expected) => {
    expect(cssFor(cls)).toContain(expected);
  });

  // Apps draw their maps with these, so nothing here need use them
  // (ARCHITECTURE §6.6). Removing one is a breaking change.
  it.each([
    "bg-map-ground",
    "fill-map-plot",
    "stroke-map-obstacle",
    "text-map-label",
    "map-surface",
    "map-focus",
    "map-marquee",
    "casing-edge",
    "attention-ring",
    "danger-ring",
    "bottom-map-foot",
    "bottom-map-foot-narrow",
    "top-canvas-beside-tools",
    "grid-cols-review",
    "grid-cols-review-details",
    "grid-cols-review-summary",
    "grid-rows-sheet-peek",
    "grid-rows-sheet-half",
    "grid-rows-sheet-full",
  ])("%s stays, for the apps' maps", (cls) => {
    expect(produces(cls)).toBe(true);
  });

  it("text styles carry size, line height, weight and tracking", () => {
    const css = cssFor("text-heading-1");
    for (const v of ["28px", "36px", "600", "-0.02em"])
      expect(css).toContain(v);
  });

  it("viewports and containers share the design system's breakpoints", () => {
    for (const at of ["", "@"]) {
      expect(cssFor(`${at}tablet:p-2`)).toContain("600px");
      expect(cssFor(`${at}desktop:p-2`)).toContain("1024px");
      expect(cssFor(`${at}wide:p-2`)).toContain("1280px");
    }
  });

  it("the dark variant keys off data-theme", () => {
    expect(cssFor("dark:bg-surface")).toContain('data-theme="dark"');
  });
});

describe("base styles", () => {
  it("colour a bare border as a hairline", () => {
    expect(build([])).toMatch(
      /\*, ::before, ::after \{\s*border-color: var\(--rw-color-border\);/,
    );
  });

  it("theme the focus ring and load the self-hosted fonts", () => {
    const base = build([]);
    expect(base).toMatch(/:focus-visible[^}]*--rw-color-focus-ring/);
    expect(base).toContain('font-family: "Inter Variable"');
  });
});

describe("cn()", () => {
  it.each([
    ["keeps a text style and a colour", "text-md text-muted"],
    ["keeps a family and a weight", "font-mono font-medium"],
    ["keeps a size and a padding", "h-control-md px-button-padding-md"],
  ])("%s", (_, classes) => {
    expect(cn(classes)).toBe(classes);
  });
  it.each([
    ["p-2.5 p-4", "p-4"],
    ["text-muted text-strong", "text-strong"],
    ["bg-subtle bg-surface", "bg-surface"],
    ["border-default border-control", "border-control"],
    ["text-sm text-lg", "text-lg"],
    ["shadow-sm shadow-button-primary", "shadow-button-primary"],
    ["duration-fast duration-base", "duration-base"],
    ["z-sticky z-modal", "z-modal"],
    ["rounded-xs rounded-md", "rounded-md"],
  ])("lets the later of %s win", (classes, winner) => {
    expect(cn(classes)).toBe(winner);
  });
});
