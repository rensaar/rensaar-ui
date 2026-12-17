// Stories run as browser tests (Playwright, Chromium) once per theme, with
// axe failing on any violation (preview.tsx: a11y.test = "error").
import path from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// Never real imagery, whatever this machine has set: no test uses the network.
// Storybook hands its variables to the stories, so it is cleared before that.
process.env.STORYBOOK_MAP_TILES = "";

const configDir = path.join(import.meta.dirname, ".storybook");

// A headless browser draws maps on the processor, and every page shares it. So
// the stories tagged "map" run after the others, one page at a time: side by side,
// they starve whatever is waiting on a timer. They also ask for less motion, so
// the map jumps where it would fly: the flight is MapLibre's, and each is a wait.
// In dark only the stories tagged "in-dark" run: the map's colours are measured
// in both themes by check:contrast, and the rest of a map story is the same in
// either theme.
const themeProject = (theme: "light" | "dark", maps: boolean) => ({
  plugins: [
    storybookTest({
      configDir,
      storybookScript: "pnpm storybook",
      initialGlobals: { theme },
      tags: maps
        ? { include: [theme === "dark" ? "in-dark" : "map"] }
        : { include: ["test"], exclude: ["map"] },
    }),
  ],
  test: {
    name: maps ? `storybook-maps-${theme}` : `storybook-${theme}`,
    sequence: { groupOrder: maps ? 1 : 0 },
    ...(maps ? { maxWorkers: 1 } : {}),
    browser: {
      enabled: true,
      provider: playwright(
        maps ? { contextOptions: { reducedMotion: "reduce" } } : {},
      ),
      headless: true,
      instances: [{ browser: "chromium" as const }],
    },
  },
});

export default defineConfig({
  test: {
    projects: [
      themeProject("light", false),
      themeProject("dark", false),
      themeProject("light", true),
      themeProject("dark", true),
    ],
  },
});
