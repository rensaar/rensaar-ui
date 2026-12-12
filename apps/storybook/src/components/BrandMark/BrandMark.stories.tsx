import { BrandMark, Logo } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Brand mark and logo",
  component: Logo,
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const lockup = canvas.getByText("Rensaar");
    const disc = lockup.firstElementChild as HTMLElement;
    const size = px(getComputedStyle(lockup).fontSize);
    const rect = disc.getBoundingClientRect();
    // Disc 0.8x the name, gap 0.45x, a true circle in accent.
    await expect(rect.width).toBeCloseTo(size * 0.8, 1);
    await expect(rect.height).toBeCloseTo(rect.width, 1);
    await expect(px(getComputedStyle(lockup).columnGap)).toBeCloseTo(
      size * 0.45,
      1,
    );
  },
});

export const ProductName = meta.story({ args: { name: "SolarLayout" } });

export const Large = meta.story({ args: { className: "text-heading-2" } });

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

export const MarkAlone = meta.story({
  render: () => (
    <p className="font-heading text-heading-4 text-ink">
      <BrandMark />
    </p>
  ),
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
