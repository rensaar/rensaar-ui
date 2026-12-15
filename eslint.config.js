// @ts-check
// Root ESLint flat config for every package, app and script in the repo.
// The Rensaar guards (no arbitrary Tailwind values, colour or px literals,
// or off-scale spacing; ARCHITECTURE §6.6) apply to component source.
// React rules arrive with the first components.
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";
import rensaar from "./eslint-rules/rensaar.js";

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
      // Linted on purpose by packages/ui/test/lint-guards.test.ts.
      "packages/ui/test/fixtures/**",
    ],
  },
  js.configs.recommended,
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
  {
    files: [
      "packages/ui/src/**/*.{ts,tsx}",
      "apps/storybook/src/**/*.{ts,tsx}",
      "packages/ui/test/fixtures/**",
    ],
    ignores: ["**/*.test.{ts,tsx}"],
    plugins: { rensaar },
    rules: { "rensaar/no-off-brand-styles": "error" },
  },
  prettier,
);
