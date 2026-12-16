import { component, size as sizeTokens } from "@rensaar/tokens";
import { Icon, Text } from "@rensaar/ui";
import { Calendar, CircleAlert, Download, Settings } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const sizes = ["xs", "2xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;

const meta = preview.meta({
  title: "Components/Icon",
  component: Icon,
  args: { icon: Settings },
  argTypes: {
    icon: { control: false },
    size: { control: "inline-radio", options: sizes },
  },
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(icon).toHaveAttribute("aria-hidden", "true");
    await expect(getComputedStyle(icon).width).toBe(sizeTokens["icon-md"]);
  },
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-wrap items-end gap-4" data-testid="sizes">
      {sizes.map((size) => (
        <Icon key={size} icon={Download} size={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const icons = [
      ...canvas.getByTestId("sizes").querySelectorAll<SVGElement>("svg"),
    ];
    await expect(icons.map((i) => getComputedStyle(i).width)).toEqual(
      sizes.map((s) => sizeTokens[`icon-${s}`]),
    );
    for (const i of icons)
      await expect(i.getAttribute("stroke-width")).toBe(
        component["icon-stroke"],
      );
  },
});

/** It takes the colour of the text around it. */
export const InheritsText = meta.story({
  render: () => (
    <Text className="flex items-center gap-2">
      <Icon icon={Calendar} />
      12 Dec 2026
    </Text>
  ),
});

export const Muted = meta.story({
  render: () => (
    <Text variant="xs" tone="muted" className="flex items-center gap-1">
      <Icon icon={Calendar} size="xs" />
      Updated 12 Dec 2026
    </Text>
  ),
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-text-muted"));
  },
});

export const Labelled = meta.story({
  render: () => <Icon icon={CircleAlert} label="Warning" size="lg" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Warning" })).toBeVisible();
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
