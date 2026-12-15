import { definePreview } from "@storybook/react-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import "../src/styles.css";
import { rensaarTheme } from "./rensaar-theme";

export type ThemeName = "light" | "dark";

/** The three widths every story is checked at (ARCHITECTURE §7). */
const viewports = {
  mobile: {
    name: "Mobile 360",
    styles: { width: "360px", height: "780px" },
    type: "mobile",
  },
  tablet: {
    name: "Tablet 768",
    styles: { width: "768px", height: "1024px" },
    type: "tablet",
  },
  desktop: {
    name: "Desktop 1280",
    styles: { width: "1280px", height: "900px" },
    type: "desktop",
  },
} as const;

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  globalTypes: {
    theme: {
      description: "Rensaar theme (data-theme on <html>)",
      toolbar: {
        title: "Theme",
        icon: "contrast",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
  },
  parameters: {
    viewport: { options: viewports },
    // axe runs on every story; any violation fails the test, in the UI and in CI.
    a11y: { test: "error" },
    layout: "fullscreen",
    docs: { theme: rensaarTheme },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Foundations",
          "Components",
          "Patterns",
          "Marketing",
          "Pages",
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      // As in an app: the theme is an attribute on <html>, nothing else.
      const theme = context.globals.theme === "dark" ? "dark" : "light";
      document.documentElement.dataset.theme = theme;
      // Each story paints its own themed ground, so it reads correctly inside
      // the (light) docs pages too.
      return (
        <div
          className={[
            "font-sans text-md text-default",
            context.parameters.ground === "subtle" ? "bg-subtle" : "bg-default",
            // A bar or a whole screen reaches the edges.
            context.parameters.bleed === true ? "" : "p-6",
          ].join(" ")}
        >
          <Story />
        </div>
      );
    },
  ],
});
