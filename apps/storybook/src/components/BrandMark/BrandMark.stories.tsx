import { BrandMark, Logo } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Brand mark and logo",
  component: Logo,
  argTypes: { size: { control: "inline-radio", options: ["md", "lg"] } },
});

/** The approved Brand mark card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-8">
      <Logo size="lg" />
      <Logo size="lg" name="SolarLayout" />
      <Logo size="lg" name="BESS" inverse />
    </div>
  ),
});

const discOf = (lockup: HTMLElement) => {
  const disc = lockup.querySelector("svg");
  if (!disc) throw new Error("no disc");
  return disc;
};

export const Default = meta.story({
  play: async ({ canvas }) => {
    const lockup = canvas.getByText("Rensaar");
    const disc = discOf(lockup);
    const rect = disc.getBoundingClientRect();
    // A true circle in the mark's own steel, not the interface's blue.
    await expect(rect.width).toBe(token("icon-xl"));
    await expect(rect.height).toBe(rect.width);
    await expect(getComputedStyle(disc).fill).toBe(rgb("color-brand-mark"));
    await expect(px(getComputedStyle(lockup).columnGap)).toBe(token("space-2"));
    await expect(getComputedStyle(lockup).color).toBe(rgb("color-text-strong"));
  },
});

export const ProductName = meta.story({ args: { name: "SolarLayout" } });

export const Large = meta.story({
  args: { size: "lg" },
  play: async ({ canvas }) => {
    const lockup = canvas.getByText("Rensaar");
    await expect(discOf(lockup).getBoundingClientRect().width).toBe(
      token("icon-xl"),
    );
    await expect(px(getComputedStyle(lockup).fontSize)).toBe(18);
    await expect(getComputedStyle(lockup).fontWeight).toBe("620");
  },
});

/** On its own dark panel, with the light mark. */
export const Inverse = meta.story({
  args: { size: "lg", inverse: true },
  play: async ({ canvas }) => {
    const lockup = canvas.getByText("Rensaar");
    const s = getComputedStyle(lockup);
    await expect(s.backgroundColor).toBe(rgb("color-bg-inverse"));
    await expect(s.color).toBe(rgb("color-text-inverse"));
    await expect(px(s.columnGap)).toBeGreaterThan(token("space-2"));
    await expect(getComputedStyle(discOf(lockup)).fill).toBe(
      rgb("color-brand-mark-inverse"),
    );
  },
});

export const HomeLink = meta.story({
  render: () => (
    <Logo asChild>
      <a href="#home" />
    </Logo>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Rensaar" })).toBeVisible();
  },
});

export const MarkAlone = meta.story({ render: () => <BrandMark /> });

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
