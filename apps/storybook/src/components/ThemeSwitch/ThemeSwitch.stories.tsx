import { ThemeProvider, ThemeSwitch } from "@rensaar/ui";
import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const STORAGE_KEY = "rensaar-theme-switch-story";

const meta = preview.meta({
  title: "Components/Theme switch",
  component: ThemeSwitch,
  args: { display: "icon" },
  // Start on the theme this test project paints, so the switch shows it
  // chosen and the page keeps its ground.
  render: (args, { globals }) => (
    <ThemeProvider
      defaultTheme={globals.theme === "dark" ? "dark" : "light"}
      storageKey={STORAGE_KEY}
    >
      <ThemeSwitch {...args} />
    </ThemeProvider>
  ),
});

const option = (radio: HTMLElement) => radio.closest("label") as HTMLElement;

export const Icons = meta.story({
  play: async ({ canvas, userEvent, globals }) => {
    const start = globals.theme === "dark" ? "dark" : "light";
    const group = canvas.getByRole("radiogroup", { name: "Theme" });
    await expect(group).toBeVisible();
    const radios = canvas.getAllByRole("radio");
    await expect(radios.map((r) => r.getAttribute("value"))).toEqual([
      "system",
      "light",
      "dark",
    ]);
    // Icons alone: square options, the 16px icon, no words on screen.
    const system = option(canvas.getByRole("radio", { name: "System" }));
    const s = getComputedStyle(system);
    await expect(px(s.paddingLeft)).toBe(token("segment-padding-block"));
    await expect(px(s.paddingTop)).toBe(token("segment-padding-block"));
    const svg = system.querySelector("svg") as SVGElement;
    await expect(svg.getBoundingClientRect().width).toBe(16);
    await expect(hasCoarseRule("pointer-coarse:min-w-touch", "min-width")).toBe(
      true,
    );
    // The chosen option fills with accent, its icon in bg.
    const chosen = option(
      canvas.getByRole("radio", { name: /light|dark/i, checked: true }),
    );
    await expect(getComputedStyle(chosen).backgroundColor).toBe(
      rgb("color-accent"),
    );
    await expect(getComputedStyle(chosen).color).toBe(rgb("color-bg"));
    // Choosing sets data-theme on <html> and keeps the choice.
    const other = start === "dark" ? "Light" : "Dark";
    await userEvent.click(canvas.getByRole("radio", { name: other }));
    await waitFor(() =>
      expect(document.documentElement.dataset.theme).toBe(other.toLowerCase()),
    );
    await expect(localStorage.getItem(STORAGE_KEY)).toBe(other.toLowerCase());
    // Arrow keys move between options.
    await userEvent.keyboard("{ArrowLeft}");
    await expect(
      canvas.getByRole("radio", {
        name: other === "Dark" ? "Light" : "System",
      }),
    ).toBeChecked();
    // Leave the page in the theme this test project runs in.
    await userEvent.click(
      canvas.getByRole("radio", { name: start === "dark" ? "Dark" : "Light" }),
    );
    await waitFor(() =>
      expect(document.documentElement.dataset.theme).toBe(start),
    );
    localStorage.removeItem(STORAGE_KEY);
  },
});

export const Labelled = meta.story({
  args: { display: "label" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Theme")).toBeVisible();
    await expect(canvas.getByText("System")).toBeVisible();
    const system = option(canvas.getByRole("radio", { name: "System" }));
    await expect(px(getComputedStyle(system).paddingLeft)).toBe(
      token("segment-padding-inline"),
    );
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    // Tab lands on the chosen option, as in any radio group.
    const focused = canvas.getByRole("radio", { checked: true });
    await expect(focused).toHaveFocus();
    await expect(getComputedStyle(option(focused)).outlineStyle).toBe("solid");
  },
});

export const Disabled = meta.story({ args: { disabled: true } });

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
