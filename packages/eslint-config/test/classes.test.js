import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { app, classes } from "../src/index.js";

const here = import.meta.dirname;

describe("classes", () => {
  it("reports a class the app's theme doesn't have, next to app()", () => {
    const messages = new Linter({ cwd: here }).verify(
      '<a className="flex bg-surface bg-surfcae tablett:flex bg-red-500" />',
      [
        app(),
        classes({ root: here, theme: "fixtures/theme.css" }),
        {
          files: ["**/*.jsx"],
          languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
        },
      ],
      "file.jsx",
    );
    expect(messages.map((m) => m.ruleId)).toEqual(
      Array(3).fill("rensaar/no-unknown-classes"),
    );
    for (const [i, name] of [
      "bg-surfcae",
      "tablett:flex",
      "bg-red-500",
    ].entries())
      expect(messages[i].message).toContain(name);
  });

  // Without the theme, the rule would check against Tailwind's defaults.
  it("stops when the theme isn't where the config says", () => {
    expect(() => classes({ root: here, theme: "gone.css" })).toThrow(
      "gone.css",
    );
  });
});
