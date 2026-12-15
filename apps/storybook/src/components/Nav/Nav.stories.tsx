import { Nav, NavBrand, NavLink, NavLinks } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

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

const meta = preview.meta({
  title: "Components/Navigation/Top nav",
  component: Nav,
  // Out of the story's padding: the bar spans the screen.
  parameters: { bleed: true },
  render: Header,
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(nav).toBeVisible();
    const s = getComputedStyle(nav);
    await expect(s.position).toBe("sticky");
    await expect(s.backgroundColor).toBe(rgb("color-surface-glass"));
    await expect(s.backdropFilter).toContain("blur");
    const current = canvas.getByRole("link", { name: "Projects" });
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(current).color).toBe(
      rgb("color-text-strong"),
    );
    const other = canvas.getByRole("link", { name: "Reports" });
    await expect(getComputedStyle(other).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(other).textDecorationLine).toBe("none");
    await expect(hasCoarseRule("pointer-coarse:h-control-lg", "height")).toBe(
      true,
    );
    await userEvent.tab();
    await userEvent.tab();
    await expect(current).toHaveFocus();
    await expect(getComputedStyle(current).outlineColor).toBe(
      rgb("color-focus-ring"),
    );
  },
});

/** On glass: the page shows through as it scrolls under the bar. */
export const OverContent = meta.story({
  render: () => (
    <div className="h-popover-width overflow-y-auto" tabIndex={0}>
      <Header />
      <div className="flex flex-col gap-4 p-6">
        {Array.from({ length: 24 }, (_, i) => (
          <p key={i}>Block E-{i + 1}: 3.30 MW, 24 strings, checked.</p>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    const area = nav.parentElement;
    if (!area) throw new Error("no scroll area");
    area.scrollTop = 120;
    await new Promise((r) => requestAnimationFrame(r));
    await expect(nav.getBoundingClientRect().top).toBeCloseTo(
      area.getBoundingClientRect().top,
      0,
    );
  },
});

export const Mobile = meta.story({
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

export const Tablet = meta.story({ globals: atTablet });

export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(px(getComputedStyle(nav).height)).toBe(token("topbar-height"));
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
