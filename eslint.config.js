// @ts-check
// Root ESLint flat config for every package, app and script in the repo.
// rensaar/no-literals keeps design values in the tokens: no arbitrary
// Tailwind values, colours, px or off-grid steps in components or stories.
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";
import { classes, css, library } from "./packages/eslint-config/src/index.js";
import { testing } from "./scripts/eslint-test-rules.js";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/storybook-static/**",
      "**/coverage/**",
      "**/node_modules/**",
      "**/.turbo/**",
      // Frozen design references, not source code.
      "design/**",
    ],
  },
  { ...js.configs.recommended, files: ["**/*.{js,mjs,cjs,ts,tsx,mts,cts}"] },
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: { globals: { ...globals.node } },
  },
  library([
    "packages/ui/src/**/*.{ts,tsx}",
    "apps/storybook/src/**/*.{ts,tsx}",
  ]),
  css(["apps/storybook/**/*.css"]),
  classes({
    root: `${import.meta.dirname}/apps/storybook`,
    theme: "src/styles.css",
    files: ["packages/ui/src/**/*.tsx", "apps/storybook/src/**/*.tsx"],
  }),
  {
    // docs/TESTING.md: tests check what people get, not class names.
    files: [
      "packages/ui/src/**/*.test.{ts,tsx}",
      "apps/storybook/src/**/*.tsx",
    ],
    // cn's output is class names.
    ignores: ["packages/ui/src/lib/cn.test.ts"],
    plugins: { testing },
    rules: { "testing/no-class-checks": "error" },
  },
  {
    // docs/TESTING.md: each story is tested once.
    files: ["apps/storybook/src/**/*.stories.tsx"],
    plugins: { testing },
    rules: { "testing/no-story-copies": "error" },
  },
  { ...prettier, files: ["**/*.{js,mjs,cjs,ts,tsx,mts,cts}"] },
);
