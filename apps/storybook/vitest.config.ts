// Stories run as browser tests (Playwright, Chromium) once per theme, with
// axe failing on any violation (preview.tsx: a11y.test = "error").
import path from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const configDir = path.join(import.meta.dirname, ".storybook");

const themeProject = (theme: "light" | "dark") => ({
  plugins: [
    storybookTest({
      configDir,
      storybookScript: "pnpm storybook",
      initialGlobals: { theme },
    }),
  ],
  test: {
    name: `storybook-${theme}`,
    browser: {
      enabled: true,
      provider: playwright({}),
      headless: true,
      instances: [{ browser: "chromium" as const }],
    },
  },
});

export default defineConfig({
  test: {
    projects: [themeProject("light"), themeProject("dark")],
  },
});
