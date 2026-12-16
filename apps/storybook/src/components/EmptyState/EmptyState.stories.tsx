import {
  Button,
  Card as Surface,
  EmptyState,
  Icon,
  SiteBoundaryArt,
} from "@rensaar/ui";
import { FolderOpen, Search, SearchX, Upload } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Empty state",
  component: EmptyState,
  parameters: { ground: "subtle" },
  args: {
    icon: FolderOpen,
    title: "No layouts yet",
    description:
      "Upload a site boundary as KMZ or DXF to generate the first layout for this project.",
    action: <Button variant="primary">Upload boundary</Button>,
  },
  argTypes: { icon: { control: false }, art: { control: false } },
  render: (args) => (
    <Surface>
      <EmptyState {...args} />
    </Surface>
  ),
});

const FirstRunState = () => (
  <EmptyState
    art={<SiteBoundaryArt />}
    title="No projects yet"
    description="Upload a site boundary and SolarLayout fills it with tables, strings and roads in about a minute."
    action={
      <>
        <Button variant="primary">
          <Icon icon={Upload} />
          Upload boundary
        </Button>
        <Button>Try a sample site</Button>
      </>
    }
  />
);

const Both = () => (
  <div className="grid gap-4 desktop:grid-cols-2">
    <Surface>
      <FirstRunState />
    </Surface>
    <Surface>
      <EmptyState
        icon={Search}
        title={'No projects match "Kar"'}
        description="Try another name or clear the filters."
        action={<Button>Clear filters</Button>}
      />
    </Surface>
  </div>
);

/** The approved Empty state card, rebuilt from the components. */
export const Card = meta.story({ render: Both });

export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole("heading", { name: "No layouts yet" });
    const t = getComputedStyle(title);
    await expect(px(t.fontSize)).toBe(16);
    await expect(t.color).toBe(rgb("color-text-strong"));
    await expect(t.fontWeight).toBe("600");
    const text = canvas.getByText(/Upload a site boundary/);
    const d = getComputedStyle(text);
    await expect(d.color).toBe(rgb("color-text-muted"));
    await expect(px(d.fontSize)).toBe(14);
    await expect(d.textAlign).toBe("center");
    await expect(d.maxWidth).not.toBe("none");
    const icon = canvasElement.querySelector("svg");
    const tile = icon?.parentElement;
    if (!icon || !tile) throw new Error("no icon tile");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-text-muted"));
    await expect(icon.getBoundingClientRect().width).toBe(token("icon-lg"));
    await expect(tile.getBoundingClientRect().width).toBe(
      token("empty-icon-tile"),
    );
    // Centred in its region.
    const region = title.parentElement;
    if (!region) throw new Error("no region");
    await expect(px(getComputedStyle(region).paddingTop)).toBe(
      token("space-12"),
    );
    const r = region.getBoundingClientRect();
    const button = canvas.getByRole("button", { name: "Upload boundary" });
    for (const el of [tile, button]) {
      const b = el.getBoundingClientRect();
      await expect(
        Math.abs(b.left - r.left - (r.right - b.right)),
      ).toBeLessThan(2);
    }
  },
});

/** Nothing exists yet: a spot illustration and up to two actions. */
export const FirstRun = meta.story({
  render: () => (
    <Surface>
      <FirstRunState />
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    const art = canvasElement.querySelector("svg");
    await expect(art?.getBoundingClientRect().width).toBe(
      token("empty-art-width"),
    );
  },
});

export const NoResults = meta.story({
  args: {
    icon: SearchX,
    title: "No blocks match these filters",
    description: "Try another status, or clear the filters to see every block.",
    action: <Button>Clear filters</Button>,
  },
});

export const TitleOnly = meta.story({
  args: { description: undefined, action: undefined, title: "Nothing to show" },
});

/** The whole page is empty, so its title is the page's `h1`. */
export const WholePage = meta.story({
  args: {
    icon: SearchX,
    title: "Page not found",
    titleLevel: 1,
    description: "The link may be old, or the project may have been deleted.",
    action: <Button>Go to projects</Button>,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
  },
});

export const Mobile = meta.story({
  tags: ["!test"],
  render: Both,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Both,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Both,
  globals: atDesktop,
});
