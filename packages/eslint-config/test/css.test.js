import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { css } from "../src/index.js";

const lint = (code) => new Linter().verify(code, [css()], "file.css");
const ids = (code) => lint(code).map((m) => m.messageId ?? m.message);

describe("no-literals in CSS reports", () => {
  it.each([
    ["a { color: #1f6db9 }", "colour"],
    ["a { background: rgb(0 0 0 / 50%); }", "colour"],
    ["a { padding: 12px }", "unit"],
    ["a { transition: color 200ms }", "unit"],
    ["@theme { --gap: 1.5rem; }", "unit"],
    ["@media (width >= 600px) { a { color: inherit } }", "unit"],
    ["a { &:hover { margin: -3px } }", "unit"],
    ["a { color: var(--rw-brand-600) }", "cssRamp"],
    ["a { max-width: var(--rw-dialog-width-md) }", "cssComponent"],
    ["a { z-index: 50 }", "cssNumber"],
    ["a { opacity: 0.4 }", "cssNumber"],
    ["a { @apply p-7 hover:bg-[#fff]; }", "offGrid"],
  ])("%s as %s", (code, id) => {
    expect(ids(code)).toContain(id);
  });

  it("where each one is", () => {
    const [found, ...rest] = lint(
      "/* 12px */\na {\n  color: inherit;\n  width: 12px;\n}\n",
    );
    expect(rest).toEqual([]);
    expect(found).toMatchObject({ line: 4, column: 3, endLine: 4 });
  });
});

describe("no-literals in CSS allows", () => {
  it.each([
    '@import "tailwindcss";\n@source "../node_modules/@rensaar/ui/dist-12px";',
    "a { padding: var(--rw-space-4); color: var(--rw-color-text); margin: 0 }",
    "a#add-fab:hover, .w-12px { width: 100%; line-height: 1.5; flex: 1 }",
    'a { background: url("data:image/svg+xml;fill=#fff;12px"); content: "12px;" }',
    "@variant tablet { a { z-index: 1; opacity: 0 } }",
    "a { @apply p-4 bg-surface; } /* #fff 12px */",
    "a { color: inherit",
    "",
  ])("%s", (code) => {
    expect(ids(code)).toEqual([]);
  });
});
