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
      <div data-theme="dark" className="flex rounded-md bg-inverse px-4 py-3">
        <Logo size="lg" name="BESS" />
      </div>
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
  },
});

export const ProductName = meta.story({ args: { name: "SolarLayout" } });

export const Large = meta.story({
  args: { size: "lg" },
  play: async ({ canvas }) => {
    const lockup = canvas.getByText("Rensaar");
    await expect(discOf(lockup).getBoundingClientRect().width).toBe(
      token("brand-mark-size"),
    );
    await expect(px(getComputedStyle(lockup).fontSize)).toBe(18);
    await expect(getComputedStyle(lockup).fontWeight).toBe("600");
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

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
