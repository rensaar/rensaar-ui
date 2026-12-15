import {
  Badge,
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  Button,
  Icon,
  PageHeader,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from "@rensaar/ui";
import { Download, ExternalLink, Plus } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const trail = (
  <Breadcrumb>
    <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
    <BreadcrumbPage>Pavagada Phase 2</BreadcrumbPage>
  </Breadcrumb>
);

const actions = (
  <>
    <Button>
      <Icon icon={ExternalLink} />
      Share
    </Button>
    <Button variant="primary">
      <Icon icon={Download} />
      Export layout
    </Button>
  </>
);

const meta = preview.meta({
  title: "Components/Page header",
  component: PageHeader,
  args: {
    title: "Pavagada Phase 2",
    description: "50.04 MWp ground-mount · Tumakuru, Karnataka",
    breadcrumb: trail,
    actions,
  },
});

/** The approved PageHeader card, rebuilt from the component. */
export const Card = meta.story({});

export const Default = meta.story({
  args: {
    title: "Projects",
    description: "Every layout your team is working on",
    breadcrumb: undefined,
    actions: (
      <Button variant="primary">
        <Icon icon={Plus} />
        New project
      </Button>
    ),
  },
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1, name: "Projects" });
    await expect(getComputedStyle(title).color).toBe(rgb("color-text-strong"));
    await expect(getComputedStyle(canvas.getByText(/Every layout/)).color).toBe(
      rgb("color-text-muted"),
    );
  },
});

export const TitleOnly = meta.story({
  args: { description: undefined, breadcrumb: undefined, actions: undefined },
});

export const WithBadge = meta.story({
  args: { badge: <Badge tone="warning">In review</Badge> },
});

export const WithTabs = meta.story({
  render: (args) => (
    <Tabs defaultValue="layout">
      <PageHeader {...args}>
        <TabList aria-label="Project">
          <Tab value="layout">Layout</Tab>
          <Tab value="exports">Exports</Tab>
          <Tab value="activity">Activity</Tab>
        </TabList>
      </PageHeader>
      <TabPanel value="layout" className="py-4">
        Twelve layouts, the newest first.
      </TabPanel>
      <TabPanel value="exports" className="py-4">
        Drawings and bills of quantities.
      </TabPanel>
      <TabPanel value="activity" className="py-4">
        Who changed what, and when.
      </TabPanel>
    </Tabs>
  ),
});

export const LongTitle = meta.story({
  args: {
    title: "Pavagada Solar Park Phase 2, Blocks C to F with shared evacuation",
    badge: <Badge>Draft</Badge>,
  },
});

/** The actions go under the title. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1 });
    await expect(px(getComputedStyle(title).fontSize)).toBe(24);
    await expect(
      canvas.getByRole("button", { name: "Share" }).getBoundingClientRect().top,
    ).toBeGreaterThan(title.getBoundingClientRect().bottom);
  },
});

export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });

/** The actions sit on the right, level with the last line. */
export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const line = canvas.getByText(/50.04 MWp/).getBoundingClientRect();
    const button = canvas
      .getByRole("button", { name: "Export layout" })
      .getBoundingClientRect();
    await expect(Math.abs(button.bottom - line.bottom)).toBeLessThan(1);
    await expect(button.left).toBeGreaterThan(line.right);
  },
});
