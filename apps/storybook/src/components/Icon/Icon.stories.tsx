import { Icon, Text } from "@rensaar/ui";
import { Calendar, CircleAlert, Download, Settings } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Icon",
  component: Icon,
  args: { icon: Settings, size: "standalone" },
  argTypes: { icon: { control: false } },
});

export const Default = meta.story({});

export const Sizes = meta.story({
  render: () => (
    <div className="flex items-end gap-4" data-testid="sizes">
      <Icon icon={Download} size="meta" />
      <Icon icon={Download} size="button" />
      <Icon icon={Download} size="iconButton" />
      <Icon icon={Download} size="standalone" />
    </div>
  ),
  play: async ({ canvas }) => {
    const icons = canvas.getByTestId("sizes").querySelectorAll("svg");
    await expect(
      [...icons].map((i) => i.getBoundingClientRect().width),
    ).toEqual([13, 14, 16, 20]);
    for (const i of icons)
      await expect(i.getAttribute("stroke-width")).toBe("1.5");
  },
});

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
    <Text variant="caption" tone="muted" className="flex items-center gap-1">
      <Icon icon={Calendar} size="meta" />
      Updated 12 Dec 2026
    </Text>
  ),
});

export const Labelled = meta.story({
  render: () => <Icon icon={CircleAlert} label="Warning" size="standalone" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Warning" })).toBeVisible();
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
