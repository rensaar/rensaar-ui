import { fileURLToPath } from "node:url";
import { defineMain } from "@storybook/react-vite/node";
import tailwindcss from "@tailwindcss/vite";
import remarkGfm from "remark-gfm";

// Stories use the packages' source, not their builds (tsconfig.json maps the
// same paths): docgen reads the TypeScript props, edits reload at once, and
// lint and typecheck never see a stale build. The built package is exercised
// by its own tests and by the reference app.
const source = (path: string) =>
  fileURLToPath(new URL(`../../../packages/${path}`, import.meta.url));

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    {
      name: "@storybook/addon-docs",
      // MDX leaves out Markdown tables unless asked for them.
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: { remarkPlugins: [remarkGfm] },
        },
      },
    },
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
      alias: [
        { find: /^@rensaar\/ui$/, replacement: source("ui/src/index.ts") },
        {
          find: /^@rensaar\/ui\/clerk$/,
          replacement: source("ui/src/clerk/index.ts"),
        },
        {
          find: /^@rensaar\/ui\/marketing$/,
          replacement: source("ui/src/marketing/index.ts"),
        },
        {
          find: /^@rensaar\/tokens$/,
          replacement: source("tokens/src/index.ts"),
        },
        {
          find: /^\.\/worker-url\.ts$/,
          replacement: fileURLToPath(
            new URL("./map-worker-url.ts", import.meta.url),
          ),
        },
      ],
    },
    // Storybook is a browser-only site, so the "use client" lines in Radix
    // and lucide-react mean nothing in its bundle; without this the bundler
    // warns once per file. The library's own build keeps its directives, and
    // check:package verifies them.
    build: {
      ...config.build,
      rolldownOptions: {
        ...config.build?.rolldownOptions,
        checks: {
          ...config.build?.rolldownOptions?.checks,
          moduleLevelDirective: false,
        },
      },
    },
  }),
});
