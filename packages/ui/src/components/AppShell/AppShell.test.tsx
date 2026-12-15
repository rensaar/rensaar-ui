import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileText, LayoutDashboard, Settings } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

/** The window's width, as the shell asks about it. */
let wide = false;
const listeners = new Set<() => void>();
function widen(next: boolean) {
  wide = next;
  act(() => {
    for (const tell of listeners) tell();
  });
}

beforeEach(() => {
  wide = false;
  listeners.clear();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return wide;
    },
    media: query,
    addEventListener: (_: string, tell: () => void) => listeners.add(tell),
    removeEventListener: (_: string, tell: () => void) =>
      listeners.delete(tell),
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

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
      "w-sidebar-width",
      "border-r",
      "bg-subtle",
      "hidden",
      "desktop:flex",
    );
    expect(screen.getByRole("main")).toHaveTextContent("Rows");
    expect(
      screen.getByRole("heading", { level: 1, name: "Invoices" }),
    ).toHaveClass("mr-auto", "text-heading-4");
  });

  it("marks the current page as a raised chip", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const current = within(nav).getByRole("link", { name: "Invoices" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass(
      "bg-surface-raised",
      "shadow-button-secondary",
      "text-strong",
      "pointer-coarse:min-h-touch",
    );
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveClass(
      "text-default",
      "hover:bg-state-hover",
    );
    expect(within(nav).getByText("Work")).toHaveClass(
      "text-section-label",
      "text-muted",
    );
  });

  it("opens the sidebar as a sheet from the menu button and closes it on a link", async () => {
    render(<App />);
    const menu = screen.getByRole("button", { name: "Open navigation" });
    expect(menu).toHaveClass("desktop:hidden");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(menu);
    const sheet = await screen.findByRole("dialog", { name: "Main" });
    expect(sheet).toHaveClass("shadow-xl", "w-sheet-nav-width", "bg-subtle");
    // Focus starts on the page you are on.
    expect(within(sheet).getByRole("link", { name: "Invoices" })).toHaveFocus();
    await userEvent.click(
      within(sheet).getByRole("link", { name: "Overview" }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes the sheet from its own button", async () => {
    render(<App />);
    await userEvent.click(
      screen.getByRole("button", { name: "Open navigation" }),
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Close navigation" }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes the sheet when the window grows past it, so the page works", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    widen(true);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body).not.toHaveStyle({ pointerEvents: "none" });
  });

  it("gives the bar a shadow once the page scrolls under it", () => {
    render(<App />);
    const bar = screen.getByRole("banner");
    expect(bar).not.toHaveAttribute("data-scrolled");
    act(() => {
      Object.defineProperty(window, "scrollY", {
        value: 40,
        configurable: true,
      });
      window.dispatchEvent(new Event("scroll"));
    });
    expect(bar).toHaveAttribute("data-scrolled");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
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

  it("shows a switcher's chevron, a new count in brand and a person's avatar", () => {
    render(
      <AppShell
        sidebar={
          <Sidebar>
            <SidebarBrand switcher asChild>
              <button type="button" />
            </SidebarBrand>
            <SidebarLink
              href="/inbox"
              icon={FileText}
              count={3}
              countTone="brand"
            >
              Inbox
            </SidebarLink>
            <SidebarLink href="/me" icon={<span data-testid="avatar" />}>
              Asha Rao
            </SidebarLink>
          </Sidebar>
        }
      />,
    );
    const brand = screen.getByRole("button", { name: "Rensaar" });
    expect(brand.querySelector(".lucide-chevron-down")).not.toBeNull();
    expect(screen.getByText("3")).toHaveClass("bg-brand");
    const person = screen.getByRole("link", { name: "Asha Rao" });
    expect(within(person).getByTestId("avatar")).toBeInTheDocument();
    expect(person.querySelector("svg")).toBeNull();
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
    expect(skip).toHaveClass(
      "not-focus:sr-only",
      "shadow-md",
      "bg-surface-raised",
    );
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main");
    expect(main).toHaveAttribute("tabindex", "-1");
    expect(main).toHaveClass("outline-none");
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
