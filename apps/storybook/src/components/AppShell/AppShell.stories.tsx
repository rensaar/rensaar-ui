import {
  AppShell,
  AppShellBody,
  AppShellHeader,
  AppShellTitle,
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Sidebar,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarLink,
  Text,
  type AppShellProps,
} from "@rensaar/ui";
import {
  FileText,
  Folder,
  LayoutDashboard,
  LogOut,
  Map,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { layout } from "@rensaar/tokens";
import { expect, screen, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

function App(props: Partial<AppShellProps>) {
  return (
    <AppShell
      {...props}
      sidebar={
        <Sidebar>
          <SidebarBrand name="SolarLayout" asChild>
            <a href="#home" />
          </SidebarBrand>
          <SidebarGroup>
            <SidebarLink href="#overview" icon={LayoutDashboard}>
              Overview
            </SidebarLink>
            <SidebarLink href="#projects" icon={Folder}>
              Projects
            </SidebarLink>
            <SidebarLink href="#layouts" icon={Map}>
              Layouts
            </SidebarLink>
          </SidebarGroup>
          <SidebarGroup label="Billing">
            <SidebarLink href="#invoices" icon={FileText} current>
              Invoices
            </SidebarLink>
            <SidebarLink href="#clients" icon={Users}>
              Clients
            </SidebarLink>
          </SidebarGroup>
          <SidebarFooter>
            <SidebarLink href="#settings" icon={Settings}>
              Settings
            </SidebarLink>
          </SidebarFooter>
        </Sidebar>
      }
    >
      <AppShellHeader>
        <AppShellTitle>Invoices</AppShellTitle>
        <Button variant="primary">New invoice</Button>
      </AppShellHeader>
      <AppShellBody>
        <Text>Twelve invoices this quarter, three awaiting payment.</Text>
      </AppShellBody>
    </AppShell>
  );
}

const meta = preview.meta({
  title: "Components/Navigation/App shell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  // The sidebar is built in App; the stories vary the shell's own props.
  args: { sidebar: null },
  render: (args) => <App {...args} />,
});

export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    const s = getComputedStyle(nav);
    await expect(nav.getBoundingClientRect().width).toBe(
      token("sidebar-width"),
    );
    // Ground + hairline: no fill of its own, no shadow.
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    await expect(s.borderRightColor).toBe(rgb("color-divider"));
    await expect(px(s.borderRightWidth)).toBe(1);
    await expect(s.boxShadow).toBe("none");
    await expect(s.position).toBe("sticky");
    const current = within(nav).getByRole("link", { name: "Invoices" });
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(current).color).toBe(rgb("color-text"));
    const bar = getComputedStyle(current, "::before");
    await expect(bar.backgroundColor).toBe(rgb("color-accent"));
    await expect(px(bar.width)).toBe(token("tab-indicator"));
    const other = within(nav).getByRole("link", { name: "Projects" });
    await expect(getComputedStyle(other).color).toBe(rgb("color-text-muted"));
    await expect(other.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      px(layout["target-min"]),
    );
    // The foot sits at the bottom of the sidebar.
    const settings = within(nav).getByRole("link", { name: "Settings" });
    await expect(
      nav.getBoundingClientRect().bottom -
        settings.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(px(layout["target-min"]));
    // The header: the title and the action, over a hairline; no menu button.
    const title = canvas.getByRole("heading", { level: 1, name: "Invoices" });
    await expect(px(getComputedStyle(title).fontSize)).toBe(20);
    // The menu button only shows below 600px.
    await expect(
      canvas.queryByRole("button", { name: "Open navigation" }),
    ).toBeNull();
    await expect(canvas.getByRole("main")).toBeVisible();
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
    await expect(r.height).toBeGreaterThanOrEqual(px(layout["target-min"]));
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    await expect(s.color).toBe(rgb("color-text"));
    await expect(s.boxShadow).not.toBe("none");
    await expect(s.outlineColor).toBe(rgb("color-accent"));
    await expect(px(s.outlineWidth)).toBe(2);
    // Top left, over the sidebar.
    await expect(r.left).toBeLessThan(token("sidebar-width"));
    await expect(r.top).toBeLessThan(px(layout["target-touch"]));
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

export const SkipLinkDark = meta.story({
  globals: { ...atDesktop, theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole("link", { name: "Skip to content" }),
    ).toHaveFocus();
  },
});

export const Collapsed = meta.story({
  args: { collapsed: true },
  globals: atDesktop,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(nav.getBoundingClientRect().width).toBe(
      token("sidebar-rail-width"),
    );
    // On the rail the names go to screen readers; links keep them.
    const link = within(nav).getByRole("link", { name: "Projects" });
    const name = within(link).getByText("Projects");
    await expect(name.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
});

export const Tablet = meta.story({
  globals: atTablet,
  play: async ({ canvas, userEvent }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(nav.getBoundingClientRect().width).toBe(
      token("sidebar-rail-width"),
    );
    // The rail's names show as tooltips on focus (after the skip link and
    // the brand).
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(
      within(nav).getByRole("link", { name: "Overview" }),
    ).toHaveFocus();
    await expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Overview",
    );
  },
});

export const TabletExpanded = meta.story({
  args: { expanded: true },
  globals: atTablet,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("navigation", { name: "Main" }).getBoundingClientRect()
        .width,
    ).toBe(token("sidebar-width"));
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    // The sidebar leaves the page below 600px.
    await expect(canvas.queryByRole("navigation", { name: "Main" })).toBeNull();
    const menu = canvas.getByRole("button", { name: "Open navigation" });
    await userEvent.click(menu);
    const sheet = await screen.findByRole("dialog", { name: "Main" });
    const s = getComputedStyle(sheet);
    await expect(s.boxShadow).not.toBe("none");
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    const overlay = sheet.parentElement;
    if (!overlay) throw new Error("no scrim");
    await expect(getComputedStyle(overlay).backgroundColor).toBe(
      rgb("color-scrim"),
    );
    // At most 85% of the screen, so the page still shows beside it.
    await expect(sheet.getBoundingClientRect().width).toBeLessThanOrEqual(
      window.innerWidth * 0.85,
    );
    const current = within(sheet).getByRole("link", { name: "Invoices" });
    await expect(current).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("dialog")).toBeNull();
    await expect(menu).toHaveFocus();
    const title = canvas.getByRole("heading", { level: 1, name: "Invoices" });
    await expect(px(getComputedStyle(title).fontSize)).toBe(18);
  },
});

export const MobileOpen = meta.story({
  render: () => <App open onOpenChange={() => undefined} />,
  globals: atMobile,
});

// The account control: the app's own avatar and menu, at the right end of
// every page's header (an extension, ARCHITECTURE §8.4).
const account = (
  <Menu>
    <MenuTrigger asChild>
      <Button variant="ghost" size="icon" aria-label="Account">
        <Icon icon={UserRound} size="iconButton" />
      </Button>
    </MenuTrigger>
    <MenuContent aria-label="Account" align="end">
      <MenuItem>
        <Icon icon={Settings} size="iconButton" />
        Manage account
      </MenuItem>
      <MenuItem>
        <Icon icon={ShieldCheck} size="iconButton" />
        Admin console
      </MenuItem>
      <MenuSeparator />
      <MenuItem>
        <Icon icon={LogOut} size="iconButton" />
        Sign out
      </MenuItem>
    </MenuContent>
  </Menu>
);

/** The account control sits at the right end of the bar, after the page's action. */
async function accountAtTheEnd(canvasElement: HTMLElement) {
  const header = within(canvasElement).getByRole("banner");
  const control = within(header).getByRole("button", { name: "Account" });
  const bar = header.getBoundingClientRect();
  const box = control.getBoundingClientRect();
  const style = getComputedStyle(header);
  await expect(bar.right - box.right).toBeCloseTo(px(style.paddingRight), 0);
  return { header, control, box };
}

export const Account = meta.story({
  args: { account },
  globals: atDesktop,
  tags: ["extension"],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { header, control, box } = await accountAtTheEnd(canvasElement);
    const action = within(header).getByRole("button", { name: "New invoice" });
    await expect(action.getBoundingClientRect().right).toBeLessThan(box.left);
    // Vertically centred on the bar's row, as the title is.
    const title = canvas.getByRole("heading", { level: 1 });
    const mid = (r: DOMRect) => r.top + r.height / 2;
    await expect(mid(box)).toBeCloseTo(mid(title.getBoundingClientRect()), 0);
    // The menu opens below it, aligned to its end.
    await userEvent.click(control);
    const menu = await screen.findByRole("menu", { name: "Account" });
    await expect(menu.getBoundingClientRect().right).toBeCloseTo(box.right, 0);
    await expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((i) => i.textContent),
    ).toEqual(["Manage account", "Admin console", "Sign out"]);
    await userEvent.keyboard("{Escape}");
    await expect(control).toHaveFocus();
  },
});

export const AccountDark = meta.story({
  args: { account },
  globals: { ...atDesktop, theme: "dark" },
  tags: ["extension"],
  play: async ({ canvasElement }) => {
    await accountAtTheEnd(canvasElement);
  },
});

export const AccountTablet = meta.story({
  args: { account },
  globals: atTablet,
  tags: ["extension"],
  play: async ({ canvasElement }) => {
    await accountAtTheEnd(canvasElement);
  },
});

export const AccountMobile = meta.story({
  args: { account },
  globals: atMobile,
  tags: ["extension"],
  play: async ({ canvas, canvasElement }) => {
    const { box } = await accountAtTheEnd(canvasElement);
    // Opposite the menu button. The control is the app's: an icon Button
    // already grows to the touch target on a coarse pointer.
    const menu = canvas.getByRole("button", { name: "Open navigation" });
    await expect(menu.getBoundingClientRect().right).toBeLessThan(box.left);
    // No sideways scroll on a phone.
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});
