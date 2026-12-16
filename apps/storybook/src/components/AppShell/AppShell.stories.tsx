import { textStyle } from "@rensaar/tokens";
import {
  AccountMenu,
  AppShell,
  AppShellBody,
  AppShellHeader,
  AppShellTitle,
  Avatar,
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  Button,
  Heading,
  Icon,
  MenuItem,
  MenuSeparator,
  Sidebar,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarLink,
  Text,
  type AppShellProps,
  SearchInput,
} from "@rensaar/ui";
import {
  BatteryCharging,
  Bell,
  CircleQuestionMark,
  FolderKanban,
  House,
  Inbox,
  LogOut,
  Plus,
  ChartColumn,
  Settings,
  ShieldCheck,
  Sun,
  Zap,
} from "lucide-react";
import { expect, screen, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { expectElevatedEdge, rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const AppSidebar = () => (
  <Sidebar>
    <SidebarBrand switcher asChild>
      <button type="button" aria-label="Rensaar, switch workspace" />
    </SidebarBrand>
    <SearchInput
      size="sm"
      aria-label="Search"
      placeholder="Search"
      shortcut="⌘K"
    />
    <SidebarGroup>
      <SidebarLink href="#home" icon={House}>
        Home
      </SidebarLink>
      <SidebarLink href="#projects" icon={FolderKanban} current>
        Projects
      </SidebarLink>
      <SidebarLink href="#reports" icon={ChartColumn}>
        Reports
      </SidebarLink>
      <SidebarLink href="#inbox" icon={Inbox} count={3} countTone="brand">
        Inbox
      </SidebarLink>
    </SidebarGroup>
    <SidebarGroup label="Products">
      <SidebarLink href="#solarlayout" icon={Sun}>
        SolarLayout
      </SidebarLink>
      <SidebarLink href="#bess" icon={BatteryCharging}>
        BESS
      </SidebarLink>
      <SidebarLink href="#substationlayout" icon={Zap}>
        SubstationLayout
      </SidebarLink>
    </SidebarGroup>
    <SidebarFooter>
      <SidebarLink href="#settings" icon={Settings}>
        Settings
      </SidebarLink>
      <SidebarLink
        href="#account"
        icon={<Avatar size="xs" name="Arun Patra" />}
      >
        Arun Patra
      </SidebarLink>
    </SidebarFooter>
  </Sidebar>
);

const account = (
  <AccountMenu label="Account" name="Arun Patra" detail="arun@example.com">
    <MenuItem>
      <Icon icon={Settings} />
      Manage account
    </MenuItem>
    <MenuItem>
      <Icon icon={ShieldCheck} />
      Admin console
    </MenuItem>
    <MenuSeparator />
    <MenuItem>
      <Icon icon={LogOut} />
      Sign out
    </MenuItem>
  </AccountMenu>
);

/** The bar: where you are on the left; search, help and alerts on the right. */
const Topbar = () => (
  <AppShellHeader>
    <Breadcrumb className="mr-auto hidden tablet:block">
      <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
      <BreadcrumbPage>Pavagada Phase 2</BreadcrumbPage>
    </Breadcrumb>
    <SearchInput
      size="sm"
      aria-label="Search projects, layouts…"
      placeholder="Search projects, layouts…"
      shortcut="⌘K"
      className="flex-1 tablet:max-w-popover-width"
    />
    <Button
      variant="ghost"
      size="sm"
      iconOnly
      aria-label="Help"
      className="hidden tablet:inline-flex"
    >
      <Icon icon={CircleQuestionMark} />
    </Button>
    <Button variant="ghost" size="sm" iconOnly aria-label="Notifications">
      <Icon icon={Bell} />
    </Button>
  </AppShellHeader>
);

const PageContent = () => (
  <div className="flex flex-col gap-6">
    <div className="flex flex-wrap items-end gap-4">
      <div className="mr-auto">
        <Heading level={1}>Pavagada Phase 2</Heading>
        <Text tone="muted">50.04 MWp ground-mount · Tumakuru, Karnataka</Text>
      </div>
      <Button variant="primary">
        <Icon icon={Plus} />
        New layout
      </Button>
    </div>
    {Array.from({ length: 24 }, (_, i) => (
      <Text key={i}>
        Block E-{i + 1}: 3.30 MW in 24 strings, checked against the inverter.
      </Text>
    ))}
  </div>
);

function App({
  header = <Topbar />,
  ...props
}: Partial<AppShellProps> & { header?: React.ReactNode }) {
  return (
    <AppShell account={account} {...props} sidebar={<AppSidebar />}>
      {header}
      <AppShellBody>
        <PageContent />
      </AppShellBody>
    </AppShell>
  );
}

const meta = preview.meta({
  title: "Components/Navigation/App shell",
  component: AppShell,
  // Out of the story's padding: the shell fills the screen.
  parameters: { bleed: true },
  // The sidebar is built in App; the stories vary the shell's own props.
  args: { sidebar: null },
  render: (args) => <App {...args} />,
});

/**
 * The approved Sidebar card, rebuilt from the component. It shows from 1024px.
 * CurrentBetweenHovered renders the same sidebar and checks it.
 */
export const Card = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  render: () => <AppShell sidebar={<AppSidebar />} />,
});

/**
 * The current item between two hovered neighbours: space-1 apart, so its ring
 * and, in dark, its drop never merge with them. A pointer hovers one item at a
 * time, so the neighbours are painted with the page's own hover fill.
 */
export const CurrentBetweenHovered = meta.story({
  globals: atDesktop,
  render: () => <AppShell sidebar={<AppSidebar />} />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    const link = (name: string) => within(nav).getByRole("link", { name });
    const [above, current, below] = [
      link("Home"),
      link("Projects"),
      link("Reports"),
    ];
    const gap = (a: HTMLElement, b: HTMLElement) =>
      b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;
    await expect(gap(above, current)).toBe(token("space-1"));
    await expect(gap(current, below)).toBe(token("space-1"));
    for (const neighbour of [above, below]) {
      const fill = styleWhen(neighbour, ":hover", "background-color");
      await expect(fill).toBe(rgb("color-state-hover"));
      neighbour.style.backgroundColor = fill ?? "";
    }
  },
});

/** The approved Topbar card, rebuilt from the component. */
export const TopbarCard = meta.story({
  globals: atDesktop,
  render: () => (
    <AppShell sidebar={null} account={account}>
      <Topbar />
    </AppShell>
  ),
});

export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    const s = getComputedStyle(nav);
    await expect(nav.getBoundingClientRect().width).toBe(
      token("sidebar-width"),
    );
    await expect(s.backgroundColor).toBe(rgb("color-bg-subtle"));
    await expect(s.borderRightColor).toBe(rgb("color-border"));
    await expect(px(s.borderRightWidth)).toBe(1);
    // It stays, top to bottom, while the page scrolls.
    await expect(s.position).toBe("sticky");
    await expect(px(s.top)).toBe(0);
    await expect(nav.getBoundingClientRect().height).toBe(window.innerHeight);
    const label = getComputedStyle(within(nav).getByText("Products"));
    await expect(label.color).toBe(rgb("color-text-muted"));
    await expect(label.fontSize).toBe(textStyle["section-label"].fontSize);
    // The current section is a raised chip.
    const current = within(nav).getByRole("link", { name: "Projects" });
    await expect(current).toHaveAttribute("aria-current", "page");
    const c = getComputedStyle(current);
    await expect(c.color).toBe(rgb("color-text-strong"));
    await expect(c.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(c.boxShadow).not.toBe("none");
    const other = within(nav).getByRole("link", { name: "Reports" });
    await expect(getComputedStyle(other).color).toBe(rgb("color-text"));
    await expect(other.getBoundingClientRect().height).toBe(
      token("menu-item-height"),
    );
    await expect(styleWhen(other, ":hover", "background-color")).toBe(
      rgb("color-state-hover"),
    );
    await expect(
      px(styleWhen(other, "pointer: coarse", "min-height") ?? ""),
    ).toBe(token("target-touch"));
    // The foot sits at the bottom of the sidebar.
    const foot = within(nav).getByRole("link", { name: "Arun Patra" });
    await expect(
      nav.getBoundingClientRect().bottom - foot.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(token("space-3") + 1);
    // The bar: 56px tall, with no menu button.
    const bar = canvas.getByRole("banner");
    await expect(bar.getBoundingClientRect().height).toBe(
      token("topbar-height"),
    );
    await expect(
      canvas.queryByRole("button", { name: "Open navigation" }),
    ).toBeNull();
    await expect(canvas.getByRole("main")).toBeVisible();
  },
});

/** The bar is glass, and casts a shadow once the page is under it. */
export const Scrolled = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("banner");
    const atRest = getComputedStyle(bar).boxShadow;
    window.scrollTo(0, 200);
    await waitFor(() => expect(bar).toHaveAttribute("data-scrolled"));
    await waitFor(() =>
      expect(getComputedStyle(bar).boxShadow).not.toBe(atRest),
    );
    await expect(bar.getBoundingClientRect().top).toBe(0);
    await expect(getComputedStyle(bar).backgroundColor).toBe(
      rgb("color-surface-glass"),
    );
  },
});

/** A page at the top level: its title in the bar. */
export const WithTitle = meta.story({
  globals: atDesktop,
  render: () => (
    <AppShell account={account} sidebar={<AppSidebar />}>
      <AppShellHeader>
        <AppShellTitle>Projects</AppShellTitle>
        <Button size="sm">Share</Button>
      </AppShellHeader>
      <AppShellBody>
        <Text>128 projects across 3 products.</Text>
      </AppShellBody>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1, name: "Projects" });
    await expect(getComputedStyle(title).fontSize).toBe(
      textStyle["heading-4"].fontSize,
    );
    // It takes the room, so what follows is at the far end.
    const bar = canvas.getByRole("banner");
    const share = within(bar).getByRole("button", { name: "Share" });
    const control = within(bar).getByRole("button", { name: "AP, Account" });
    await expect(
      control.getBoundingClientRect().left -
        share.getBoundingClientRect().right,
    ).toBeLessThanOrEqual(token("space-4"));
  },
});

export const SkipLink = meta.story({
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    // Hidden until a keyboard reaches it: it is the first thing it reaches.
    await expect(skip.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await userEvent.tab();
    await expect(skip).toHaveFocus();
    const s = getComputedStyle(skip);
    const r = skip.getBoundingClientRect();
    await expect(r.height).toBeGreaterThanOrEqual(token("target-min"));
    await expect(s.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(s.color).toBe(rgb("color-text-strong"));
    await expect(s.boxShadow).not.toBe("none");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
    // Top left, over the sidebar.
    await expect(r.left).toBeLessThan(token("sidebar-width"));
    await expect(r.top).toBeLessThan(token("target-touch"));
    // It goes past the sidebar to the page, which takes focus without a ring.
    // (Following the link would change the story frame's address, so the
    // test focuses the target the way the browser does.)
    const main = canvas.getByRole("main");
    await expect(skip).toHaveAttribute("href", `#${main.id}`);
    await expect(main).toHaveAttribute("tabindex", "-1");
    main.focus();
    await expect(main).toHaveFocus();
    await expect(getComputedStyle(main).outlineStyle).toBe("none");
  },
});

/** The account control sits at the right end of the bar. */
export const Account = meta.story({
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const bar = canvas.getByRole("banner");
    const control = within(bar).getByRole("button", { name: "AP, Account" });
    const box = control.getBoundingClientRect();
    await expect(bar.getBoundingClientRect().right - box.right).toBeCloseTo(
      px(getComputedStyle(bar).paddingRight),
      0,
    );
    await userEvent.click(control);
    const menu = await screen.findByRole("menu", { name: "Account" });
    await waitFor(() =>
      expect(menu.getBoundingClientRect().right).toBeCloseTo(box.right, 0),
    );
    await expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((i) => i.textContent),
    ).toEqual(["Manage account", "Admin console", "Sign out"]);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(control).toHaveFocus());
  },
});

/** Opens the sheet from the menu button, checks it and closes it on Escape. */
async function sheetOpensAndCloses(
  canvasElement: HTMLElement,
  user: {
    click: (el: Element) => Promise<void>;
    keyboard: (keys: string) => Promise<void>;
  },
) {
  const canvas = within(canvasElement);
  // The sidebar leaves the page below 1024px.
  await expect(canvas.queryByRole("navigation", { name: "Main" })).toBeNull();
  const menu = canvas.getByRole("button", { name: "Open navigation" });
  await user.click(menu);
  const sheet = await screen.findByRole("dialog", { name: "Main" });
  const s = getComputedStyle(sheet);
  // One edge: the border in light, the shadow's ring in dark.
  await expectElevatedEdge(sheet, ["Right"], "shadow-xl");
  await expect(s.backgroundColor).toBe(rgb("color-bg-subtle"));
  await expect(px(s.width)).toBe(token("sheet-nav-width"));
  const overlay = sheet.parentElement;
  if (!overlay) throw new Error("no scrim");
  await expect(getComputedStyle(overlay).backgroundColor).toBe(
    rgb("color-scrim"),
  );
  // Focus starts on the page you are on.
  await expect(
    within(sheet).getByRole("link", { name: "Projects" }),
  ).toHaveFocus();
  await waitFor(() =>
    expect(
      within(sheet).getByRole("button", { name: "Close navigation" }),
    ).toBeVisible(),
  );
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await expect(menu).toHaveFocus();
  // No sideways scroll.
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
    window.innerWidth,
  );
}

export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: async ({ canvasElement, userEvent }) => {
    await sheetOpensAndCloses(canvasElement, userEvent);
  },
});

export const TabletOpen = meta.story({
  tags: ["!test"],
  args: { open: true },
  globals: atTablet,
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvasElement, userEvent }) => {
    await sheetOpensAndCloses(canvasElement, userEvent);
  },
});

export const MobileOpen = meta.story({
  args: { open: true },
  globals: atMobile,
});

/** Choosing a section closes the sheet. */
export const MobileChoose = meta.story({
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Open navigation" }),
    );
    const sheet = await screen.findByRole("dialog", { name: "Main" });
    const link = within(sheet).getByRole("link", { name: "Reports" });
    // Following it would change the story frame's address.
    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
    await userEvent.click(link);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
