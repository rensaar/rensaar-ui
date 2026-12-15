import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { app, library } from "../src/index.js";

const ids = (code, preset = library) =>
  new Linter()
    .verify(
      code,
      [
        preset(),
        {
          files: ["**/*.jsx"],
          languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
        },
      ],
      "file.jsx",
    )
    .map((m) => m.messageId ?? m.message);

describe("no-literals reports", () => {
  it.each([
    ['"p-[13px]"', "arbitrary"],
    ['"tablet:hover:bg-[#fff]"', "arbitrary"],
    ['"h-(--btn-h)"', "arbitrary"],
    ['"[mask-type:luminance]"', "arbitrary"],
    ['"[mask:none]"', "arbitrary"],
    ['"#1f6db9"', "colour"],
    ['"rgb(0, 0, 0)"', "colour"],
    ['"hwb(209 12% 29%)"', "colour"],
    ['"0 1px 2px"', "unit"],
    ['"200ms"', "unit"],
    ["`${n}px`", "unit"],
    ['"p-7"', "offGrid"],
    ['"tablet:-mt-9"', "offGrid"],
    ['"bg-brand-600"', "ramp"],
    ['"hover:text-neutral-500/50"', "ramp"],
    ['"duration-200"', "number"],
    ['"z-50"', "number"],
    ['"opacity-50"', "number"],
    ['"border-4"', "number"],
    ["<a style={{ padding: 12 }} />", "styleNumber"],
  ])("%s as %s", (code, id) => {
    expect(ids(`x = ${code}`)).toContain(id);
  });

  it("component measurements in apps only", () => {
    const code = 'x = "max-w-dialog-width-md px-button-padding-md"';
    expect(ids(code, app)).toEqual(["component", "component"]);
    expect(ids(code)).toEqual([]);
  });
});

describe("no-literals allows", () => {
  it.each([
    '"bg-surface text-muted border border-control p-4 gap-2.5 -mt-1"',
    '"h-control-md size-icon-md duration-base z-modal opacity-0 border-0"',
    '"[&_svg]:shrink-0 data-[state=open]:bg-state-pressed w-full h-1/2"',
    '"[data-status] [aria-hidden=true]"',
    '"Issue #43 took 12 days (see p-notes)"',
    '<a href="#add-client" />',
    "<a style={{ padding: 0 }} />",
  ])("%s", (code) => {
    expect(ids(`x = ${code}`, app)).toEqual([]);
  });

  it("module paths", () => {
    expect(ids('import "./icon-12px.js"')).toEqual([]);
  });
});
