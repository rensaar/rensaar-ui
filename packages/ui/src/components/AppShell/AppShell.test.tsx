import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileText, LayoutDashboard, Settings } from "lucide-react";
import { describe, expect, it } from "vitest";
import {
  AppShell,
  AppShellBody,
  AppShellHeader,
  AppShellTitle,
  Sidebar,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarLink,
  type AppShellProps,
} from "./AppShell.tsx";

function App(props: Partial<AppShellProps>) {
  return (
    <AppShell
      sidebar={
        <Sidebar>
          <SidebarBrand name="SolarLayout" />
          <SidebarGroup label="Work">
            <SidebarLink href="/" icon={LayoutDashboard}>
              Overview
            </SidebarLink>
            <SidebarLink href="/invoices" icon={FileText} current>
              Invoices
            </SidebarLink>
          </SidebarGroup>
          <SidebarFooter>
            <SidebarLink href="/settings" icon={Settings}>
              Settings
            </SidebarLink>
          </SidebarFooter>
        </Sidebar>
      }
      {...props}
    >
      <AppShellHeader>
        <AppShellTitle>Invoices</AppShellTitle>
      </AppShellHeader>
      <AppShellBody>Rows</AppShellBody>
    </AppShell>
  );
}

describe("AppShell", () => {
  it("lays out a navigation landmark beside a header and the main landmark", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toHaveClass(
      "sticky",
      "top-0",
      "h-dvh",
      "border-r",
      "border-divider",
      "bg-bg",
      "hidden",
      "tablet:flex",
    );
    expect(screen.getByRole("main")).toHaveTextContent("Rows");
    expect(
      screen.getByRole("heading", { level: 1, name: "Invoices" }),
    ).toHaveClass("font-heading", "mr-auto", "tablet:text-heading-4");
  });

  it("is the rail on tablets and full width on desktops by default", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toHaveClass(
      "tablet:w-sidebar-rail-width",
      "desktop:w-sidebar-width",
    );
    // On the rail the names stay for screen readers.
    const link = within(nav).getByRole("link", { name: "Overview" });
    expect(within(link).getByText("Overview")).toHaveClass(
      "tablet:sr-only",
      "desktop:not-sr-only",
    );
  });

  it("can be the rail everywhere, or full width on tablets too", () => {
    const { unmount } = render(<App collapsed />);
    expect(screen.getByRole("navigation", { name: "Main" })).toHaveClass(
      "desktop:w-sidebar-rail-width",
    );
    unmount();
    render(<App expanded />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toHaveClass("tablet:w-sidebar-width");
    expect(within(nav).getByText("Overview")).not.toHaveClass("tablet:sr-only");
  });

  it("marks the current page with the accent rule, others muted", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const current = within(nav).getByRole("link", { name: "Invoices" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass(
      "text-ink",
      "before:w-tab-indicator",
      "before:bg-accent",
      "min-h-min",
      "pointer-coarse:min-h-touch",
    );
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveClass(
      "text-muted",
      "hover:text-accent",
    );
    expect(within(nav).getByText("Work")).toHaveClass(
      "text-table-head",
      "uppercase",
      "text-muted",
    );
  });

  it("opens the sidebar as a sheet from the menu button and closes it on a link", async () => {
    render(<App />);
    const menu = screen.getByRole("button", { name: "Open navigation" });
    expect(menu).toHaveClass("tablet:hidden");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(menu);
    const sheet = await screen.findByRole("dialog", { name: "Main" });
    expect(sheet).toHaveClass("shadow-lg", "w-sidebar-width", "bg-bg");
    // Focus starts on the page you are on.
    expect(within(sheet).getByRole("link", { name: "Invoices" })).toHaveFocus();
    // Every name shows in the sheet.
    expect(within(sheet).getByText("Overview")).not.toHaveClass(
      "tablet:sr-only",
    );
    await userEvent.click(
      within(sheet).getByRole("link", { name: "Overview" }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes the sheet on Escape and returns focus to the menu button", async () => {
    render(<App />);
    const menu = screen.getByRole("button", { name: "Open navigation" });
    await userEvent.click(menu);
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(menu).toHaveFocus();
  });

  it("takes a router link through asChild", () => {
    render(
      <AppShell
        sidebar={
          <Sidebar>
            <SidebarLink asChild icon={FileText}>
              <a href="/reports">Reports</a>
            </SidebarLink>
          </Sidebar>
        }
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Main" });
    const link = within(nav).getByRole("link", { name: "Reports" });
    expect(link).toHaveAttribute("href", "/reports");
    expect(link.querySelector("svg")).not.toBeNull();
  });

  it("starts with a skip link to the main landmark, hidden until focused", async () => {
    render(<App />);
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(skip).toHaveAttribute("href", "#main");
    expect(skip).toHaveClass("not-focus:sr-only", "shadow-md", "bg-bg");
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main");
    expect(main).toHaveAttribute("tabindex", "-1");
    expect(main).toHaveClass("focus:outline-none");
    // It is the first thing a keyboard reaches.
    await userEvent.tab();
    expect(skip).toHaveFocus();
  });

  it("takes the skip link's words and the main id", () => {
    render(<App skipLinkLabel="Zum Inhalt" mainId="page" />);
    expect(screen.getByRole("link", { name: "Zum Inhalt" })).toHaveAttribute(
      "href",
      "#page",
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", "page");
  });

  it("ends each page's header with the shell's account control", () => {
    const shell = (title: string) => (
      <AppShell sidebar={null} account={<button type="button">Account</button>}>
        <AppShellHeader>
          <AppShellTitle>{title}</AppShellTitle>
          <button type="button">New invoice</button>
        </AppShellHeader>
      </AppShell>
    );
    const { rerender } = render(shell("Invoices"));
    const header = screen.getByRole("banner");
    const account = within(header).getByRole("button", { name: "Account" });
    const action = within(header).getByRole("button", { name: "New invoice" });
    // After the page's own action, at the end of the bar.
    expect(
      action.compareDocumentPosition(account) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(header.lastElementChild).toContainElement(account);
    // Another page's header shows the same control without passing it.
    rerender(shell("Clients"));
    expect(
      within(screen.getByRole("banner")).getByRole("button", {
        name: "Account",
      }),
    ).toBeInTheDocument();
  });

  it("refuses parts used outside the shell", () => {
    expect(() =>
      render(
        <SidebarLink href="/" icon={FileText}>
          Home
        </SidebarLink>,
      ),
    ).toThrow(/inside <AppShell>/);
  });
});
