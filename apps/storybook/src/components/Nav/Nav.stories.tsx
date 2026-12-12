import { textStyle } from "@rensaar/tokens";
import { Nav, NavBrand, NavLink, NavLinks } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Navigation/Top nav",
  component: Nav,
  parameters: { layout: "fullscreen" },
});

const links = [
  "Projects",
  "Layouts",
  "Energy yield",
  "Cable schedules",
  "Reports",
  "Settings",
];

const Header = () => (
  <Nav>
    <NavBrand asChild>
      <a href="#home" />
    </NavBrand>
    <NavLinks data-testid="links">
      {links.map((l, i) => (
        <NavLink key={l} href={`#${l}`} current={i === 0}>
          {l}
        </NavLink>
      ))}
    </NavLinks>
  </Nav>
);

export const Default = meta.story({
  render: Header,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("navigation", { name: "Main" }),
    ).toBeVisible();
    const current = canvas.getByRole("link", { name: "Projects" });
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(current).color).toBe(rgb("color-accent"));
    const other = canvas.getByRole("link", { name: "Reports" });
    await expect(getComputedStyle(other).color).toBe(rgb("color-text"));
    await expect(getComputedStyle(other).fontSize).toBe(
      textStyle["input-text"].fontSize,
    );
    await expect(getComputedStyle(other).textDecorationLine).toBe("none");
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
  },
});

export const Mobile = meta.story({
  render: Header,
  globals: atMobile,
  play: async ({ canvas }) => {
    const brand = canvas.getByRole("link", { name: "Rensaar" });
    const row = canvas.getByTestId("links");
    // The links wrap below the brand and scroll sideways.
    await expect(row.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      brand.getBoundingClientRect().bottom,
    );
    await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    await expect(getComputedStyle(row).scrollbarWidth).toBe("none");
  },
});

export const Tablet = meta.story({ render: Header, globals: atTablet });

export const Desktop = meta.story({
  render: Header,
  globals: atDesktop,
  play: async ({ canvas }) => {
    const brand = canvas
      .getByRole("link", { name: "Rensaar" })
      .getBoundingClientRect();
    const first = canvas
      .getByRole("link", { name: "Projects" })
      .getBoundingClientRect();
    // One row: brand left, links right.
    await expect(first.top).toBeLessThan(brand.bottom);
    await expect(first.left).toBeGreaterThan(brand.right);
  },
});
