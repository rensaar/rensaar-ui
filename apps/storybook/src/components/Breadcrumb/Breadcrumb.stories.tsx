import { textStyle } from "@rensaar/tokens";
import {
  Breadcrumb,
  BreadcrumbGap,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Breadcrumb",
  component: Breadcrumb,
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
      <BreadcrumbLink href="#pavagada">Pavagada Phase 2</BreadcrumbLink>
      <BreadcrumbPage>Layout v3</BreadcrumbPage>
    </Breadcrumb>
  ),
});

/** The approved Breadcrumb card, rebuilt from the components. */
export const Card = meta.story({});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Breadcrumb" });
    await expect(getComputedStyle(nav).fontSize).toBe(
      textStyle["text-sm"].fontSize,
    );
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    const link = canvas.getByRole("link", { name: "Projects" });
    await expect(getComputedStyle(link).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(link).textDecorationLine).toBe("none");
    const sep = nav.querySelector('[aria-hidden="true"]');
    if (!sep) throw new Error("no separator");
    await expect(getComputedStyle(sep).color).toBe(rgb("color-text-disabled"));
    const page = canvas.getByText("Layout v3");
    await expect(page).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(page).color).toBe(rgb("color-text-strong"));
    await expect(hasCoarseRule("touch-area", "position")).toBe(true);
  },
});

const Deep = () => (
  <Breadcrumb>
    <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
    <BreadcrumbGap />
    <BreadcrumbLink href="#layouts">Layouts</BreadcrumbLink>
    <BreadcrumbPage>
      Revision 4, east block with the new inverter yard
    </BreadcrumbPage>
  </Breadcrumb>
);

/** Past three levels, the middle ones give way to a gap. */
export const Collapsed = meta.story({
  render: Deep,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("More levels")).toBeInTheDocument();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link", { name: "Projects" });
    await expect(link).toHaveFocus();
    const s = getComputedStyle(link);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
  },
});

export const Mobile = meta.story({
  render: Deep,
  globals: atMobile,
  play: async ({ canvas }) => {
    // The current page is cut short rather than the trail overflowing.
    const list = canvas.getByRole("list");
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    const page = canvas.getByText(/Revision 4/);
    await expect(getComputedStyle(page).textOverflow).toBe("ellipsis");
    await expect(page.scrollWidth).toBeGreaterThan(page.clientWidth);
  },
});
export const Tablet = meta.story({ render: Deep, globals: atTablet });
export const Desktop = meta.story({ render: Deep, globals: atDesktop });
