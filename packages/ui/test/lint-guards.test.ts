// The repo's real ESLint config applies rensaar/no-literals to component
// source, and every stylesheet in this package is generated. The rule's own
// cases are tested in @rensaar/eslint-config.
import { globSync } from "node:fs";
import { ESLint, type Linter } from "eslint";
import { describe, expect, it } from "vitest";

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
