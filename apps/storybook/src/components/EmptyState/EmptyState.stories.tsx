import { Button, Card, EmptyState } from "@rensaar/ui";
import { FolderOpen, SearchX } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Empty state",
  component: EmptyState,
  args: {
    icon: FolderOpen,
    title: "No layouts yet",
    description:
      "Upload a site boundary as KMZ or DXF to generate the first layout for this project.",
    action: <Button variant="primary">Upload boundary</Button>,
  },
  render: (args) => (
    <Card>
      <EmptyState {...args} />
    </Card>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole("heading", { name: "No layouts yet" });
    const t = getComputedStyle(title);
    await expect(px(t.fontSize)).toBe(16);
    await expect(t.color).toBe(rgb("color-text"));
    const text = canvas.getByText(/Upload a site boundary/);
    const d = getComputedStyle(text);
    await expect(d.color).toBe(rgb("color-text-muted"));
    await expect(px(d.fontSize)).toBe(13);
    await expect(text.getBoundingClientRect().width).toBeLessThanOrEqual(
      token("empty-max-width"),
    );
    await expect(d.textAlign).toBe("center");
    const icon = canvasElement.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-text-muted"));
    await expect(icon.getBoundingClientRect().width).toBe(20);
    // Centred in its region.
    const region = title.parentElement;
    if (!region) throw new Error("no region");
    const r = region.getBoundingClientRect();
    const b = canvas
      .getByRole("button", { name: "Upload boundary" })
      .getBoundingClientRect();
    await expect(Math.abs(b.left - r.left - (r.right - b.right))).toBeLessThan(
      2,
    );
  },
});

export const NoResults = meta.story({
  args: {
    icon: SearchX,
    title: "No blocks match these filters",
    description: "Try another status, or clear the filters to see every block.",
    action: <Button variant="ghost">Clear filters</Button>,
  },
});

export const TitleOnly = meta.story({
  args: { description: undefined, action: undefined, title: "Nothing to show" },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
