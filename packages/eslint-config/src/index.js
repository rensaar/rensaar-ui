// @ts-check
// ESLint flat-config presets for the Rensaar Web Design System.
//   import { app } from "@rensaar/eslint-config";
//   export default [...yourConfig, app()];
import { noLiterals } from "./rule.js";

const plugin = {
  meta: { name: "@rensaar/eslint-config" },
  rules: { "no-literals": noLiterals },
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

export default { app, library };
