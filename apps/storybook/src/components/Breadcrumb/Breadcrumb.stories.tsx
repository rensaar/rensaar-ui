import { textStyle } from "@rensaar/tokens";
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Breadcrumb",
  component: Breadcrumb,
  render: () => (
    <Breadcrumb>
      <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
      <BreadcrumbLink href="#bhadla">Bhadla 50 MW</BreadcrumbLink>
      <BreadcrumbLink href="#layouts">Layouts</BreadcrumbLink>
      <BreadcrumbPage>
        Revision 4, east block with the new inverter yard
      </BreadcrumbPage>
    </Breadcrumb>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Breadcrumb" });
    const s = getComputedStyle(nav);
    await expect(s.fontSize).toBe(textStyle["body-sm"].fontSize);
    await expect(s.fontFamily).toContain("Barlow");
    const link = canvas.getByRole("link", { name: "Projects" });
    await expect(getComputedStyle(link).color).toBe(rgb("color-accent"));
    await expect(getComputedStyle(link).textDecorationLine).toBe("none");
    const sep = nav.querySelector('[aria-hidden="true"]');
    if (!sep) throw new Error("no separator");
    await expect(getComputedStyle(sep).color).toBe(rgb("color-text-muted"));
    const page = canvas.getByText(/Revision 4/);
    await expect(page).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(page).color).toBe(rgb("color-text"));
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link", { name: "Projects" });
    await expect(link).toHaveFocus();
    const s = getComputedStyle(link);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-accent"));
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    // The trail wraps rather than overflowing.
    const list = canvas.getByRole("list");
    await expect(getComputedStyle(list).flexWrap).toBe("wrap");
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
});
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
