// The repo's real ESLint config applies rensaar/no-literals to component
// source, and every stylesheet in this package is generated. The rule's own
// cases are tested in @rensaar/eslint-config. The two rules that keep
// docs/TESTING.md true are this repo's alone, so their cases are here.
import { globSync } from "node:fs";
import { ESLint, Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { testing } from "../../../scripts/eslint-test-rules.js";

const REPO_ROOT = new URL("../../../", import.meta.url).pathname;

describe("no design value is written by hand", () => {
  it.each([
    "packages/ui/src/components/Button/Button.tsx",
    "apps/storybook/src/components/Button/Button.stories.tsx",
  ])("the rule is an error in %s", async (file) => {
    const eslint = new ESLint({ cwd: REPO_ROOT });
    const config = (await eslint.calculateConfigForFile(
      `${REPO_ROOT}${file}`,
    )) as Pick<Linter.Config, "rules">;
    expect(config.rules?.["rensaar/no-literals"]).toEqual([2, { app: false }]);
  });

  it("theme.css is the only stylesheet here", () => {
    const files = globSync("**/*.css", {
      cwd: `${REPO_ROOT}packages/ui`,
      exclude: ["node_modules/**", "dist/**"],
    });
    expect(files).toEqual(["theme.css"]);
  });
});

describe("tests follow docs/TESTING.md", () => {
  const reports = (code: string) =>
    new Linter()
      .verify(code, {
        plugins: { testing },
        rules: {
          "testing/no-class-checks": "error",
          "testing/no-story-copies": "error",
        },
      })
      .map((m) => m.messageId ?? m.message);

  it.each([
    ["packages/ui/src/components/Badge/Badge.test.tsx", "no-class-checks"],
    [
      "apps/storybook/src/components/Badge/Badge.stories.tsx",
      "no-story-copies",
    ],
  ])("%s is checked by %s", async (file, rule) => {
    const config = (await new ESLint({
      cwd: REPO_ROOT,
    }).calculateConfigForFile(`${REPO_ROOT}${file}`)) as Pick<
      Linter.Config,
      "rules"
    >;
    expect(config.rules?.[`testing/${rule}`]).toEqual([2]);
  });

  it.each([
    'expect(x).toHaveClass("a");',
    'expect(x.className).toBe("a");',
    'expect(x.classList.contains("a")).toBe(true);',
    'expect(x).toHaveAttribute("class", "a");',
  ])("a component test can't check a class name: %s", (code) => {
    expect(reports(code)).toEqual(["classCheck"]);
  });

  it.each([
    ["a copy at another width", "{ globals: atMobile }", ["copy"]],
    [
      "a copy that borrows its content",
      "{ render: Card.input.render, globals: atMobile }",
      ["copy"],
    ],
    [
      "a theme pinned",
      '{ args: { b: 1 }, globals: { theme: "dark" } }',
      ["pinnedTheme"],
    ],
    ["a copy that isn't tested", '{ tags: ["!test"], globals: atMobile }', []],
    ["a width that is checked", "{ globals: atMobile, play: wide }", []],
    ["other content", "{ args: { b: 1 } }", []],
    [
      "content nothing tests",
      '{ tags: ["!test"], args: { b: 1 } }',
      ["untested"],
    ],
  ])("stories: %s", (_, story, expected) => {
    const same = story.includes("Card.input") ? "{ render: show }" : "{}";
    expect(
      reports(
        `export const Card = meta.story(${same});\nexport const Other = meta.story(${story});`,
      ),
    ).toEqual(expected);
  });
});
