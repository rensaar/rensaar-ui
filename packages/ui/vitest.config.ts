import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        // The theme, the lint guards and the built package: plain Node.
        test: {
          name: "node",
          include: ["test/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        // Component logic and rendering: Testing Library on jsdom. Real-browser
        // interaction and axe run as Storybook stories in apps/storybook.
        test: {
          name: "dom",
          include: ["src/**/*.test.{ts,tsx}"],
          environment: "jsdom",
          setupFiles: ["./src/test-setup.ts"],
        },
      },
    ],
  },
});
