import { fileURLToPath } from "node:url";
import { defineMain } from "@storybook/react-vite/node";
import tailwindcss from "@tailwindcss/vite";

// Stories use the library's source, not its build: docgen reads the
// TypeScript props and edits reload at once. The built package is exercised
// by its own tests and by the reference app.
const uiSource = fileURLToPath(
  new URL("../../../packages/ui/src/", import.meta.url),
);

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  core: { disableTelemetry: true },
  // Tailwind runs through Vite exactly as in a consuming Vite app.
  viteFinal: (config) => ({
    ...config,
    plugins: [...(config.plugins ?? []), tailwindcss()],
    resolve: {
      ...config.resolve,
      alias: [{ find: /^@rensaar\/ui$/, replacement: `${uiSource}index.ts` }],
    },
  }),
});
