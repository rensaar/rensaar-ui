// @ts-check
// ESLint flat-config presets for the Rensaar Web Design System.
//   import { app } from "@rensaar/eslint-config";
//   export default [...yourConfig, app()];
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import tailwind from "eslint-plugin-better-tailwindcss";
import { cssLanguage } from "./css-language.js";
import { noLiterals } from "./rule.js";

const plugin = {
  meta: { name: "@rensaar/eslint-config" },
  rules: {
    "no-literals": noLiterals,
    "no-unknown-classes": tailwind.rules["no-unknown-classes"],
  },
  languages: { css: cssLanguage },
};

/**
 * @param {boolean} isApp
 * @param {string[]} files
 * @returns {import("eslint").Linter.Config}
 */
const preset = (isApp, files) => ({
  name: `rensaar/${isApp ? "app" : "library"}`,
  files,
  ignores: ["**/*.test.{ts,tsx,js,jsx}", "**/*.generated.*"],
  plugins: { rensaar: plugin },
  rules: { "rensaar/no-literals": ["error", { app: isApp }] },
});

/** For an app: token utilities only, and no component measurements. */
export const app = (files = ["**/*.{ts,tsx,js,jsx}"]) => preset(true, files);

/** For @rensaar/ui itself, whose components read the component tokens. */
export const library = (files = ["**/*.{ts,tsx,js,jsx}"]) =>
  preset(false, files);

/**
 * For an app's own CSS files, next to `app()`. Give your JavaScript configs
 * `files`, or ESLint runs their rules on the CSS too.
 * @returns {import("eslint").Linter.Config}
 */
export const css = (files = ["**/*.css"]) => ({
  name: "rensaar/css",
  files,
  ignores: ["**/*.generated.*"],
  plugins: { rensaar: plugin },
  language: "rensaar/css",
  rules: { "rensaar/no-literals": ["error", { app: true }] },
});

/**
 * Reports a class the theme doesn't have: Tailwind writes no CSS for a
 * misspelt or removed one, and says nothing. It reads className, cn() and
 * cva(), not a class kept in a constant of another name.
 * @param {object} options
 * @param {string} options.root The folder the app is in: import.meta.dirname.
 * @param {string} options.theme The CSS file that imports Tailwind and the theme, from that folder.
 * @param {string[]} [options.files]
 * @returns {import("eslint").Linter.Config}
 */
export const classes = ({ root, theme, files = ["**/*.{tsx,jsx}"] }) => {
  const entryPoint = resolve(root, theme);
  // Without it the plugin would check against Tailwind's own defaults.
  if (!existsSync(entryPoint))
    throw new Error(`classes(): there is no theme at ${entryPoint}`);
  return {
    name: "rensaar/classes",
    files,
    ignores: ["**/*.test.{tsx,jsx}", "**/*.generated.*"],
    plugins: { rensaar: plugin },
    settings: { "better-tailwindcss": { cwd: root, entryPoint } },
    rules: { "rensaar/no-unknown-classes": "error" },
  };
};

export default { app, library, css, classes };
