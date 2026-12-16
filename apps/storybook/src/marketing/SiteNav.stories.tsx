import { Button } from "@rensaar/ui";
import { Section, SiteLogo, SiteNav, SiteNavLink } from "@rensaar/ui/marketing";
import { expect, screen, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectElevatedEdge } from "../components/checks";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoNav } from "./demo";

const meta = preview.meta({
  title: "Marketing/Site nav",
  component: SiteNav,
  parameters: { bleed: true },
  args: { brand: undefined, children: undefined },
  render: (args) => <DemoNav {...args} />,
});

/** The approved SiteNav card. */
export const Card = meta.story({});

const Page = () => (
  <>
    <DemoNav />
    <main className="bg-subtle px-margin-mobile py-24">
      <h1 className="text-heading-1 text-strong">Product</h1>
      {Array.from({ length: 24 }, (_, i) => (
        <p key={i} className="py-4">
          Block E-{i + 1}: 3.30 MW, 24 strings, checked.
        </p>
      ))}
    </main>
  </>
);

/** Clear at the top of the page, glass once it has scrolled. */
export const OnScroll = meta.story({
  render: Page,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("banner");
    await expect(getComputedStyle(bar).backdropFilter).toBe("none");
    window.scrollTo({ top: 200, behavior: "instant" });
    await waitFor(async () => {
      await expect(getComputedStyle(bar).backdropFilter).toContain("blur");
    });
    await expect(bar.getBoundingClientRect().top).toBe(0);
    window.scrollTo({ top: 0, behavior: "instant" });
    await waitFor(async () => {
      await expect(getComputedStyle(bar).backdropFilter).toBe("none");
    });
  },
});

/** On a phone the links and "Sign in" are in the sheet. */
export const MenuOpen = meta.story({
  globals: atMobile,
  render: Page,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("link", { name: "Sign in" })).toBeNull();
    const menu = canvas.getByRole("button", { name: "Open menu" });
    await userEvent.click(menu);
    const sheet = await screen.findByRole("dialog", { name: "Main" });
    // One edge: the border in light, the shadow's ring in dark.
    await expectElevatedEdge(sheet, ["Right"], "shadow-xl");
    const link = screen.getByRole("link", { name: "Pricing" });
    // Following it would change the story frame's address.
    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
    await userEvent.click(link);
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).toBeNull();
    });
    await userEvent.click(menu);
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).toBeNull();
    });
    await expect(menu).toHaveFocus();
    await userEvent.click(menu);
    const signIn = await screen.findByRole("link", { name: "Sign in" });
    await waitFor(async () => {
      await expect(signIn).toBeVisible();
    });
  },
});

/** An app's public page that isn't marketing, such as a shared report. */
export const Minimal = meta.story({
  render: () => (
    <SiteNav
      variant="minimal"
      brand={
        <SiteLogo asChild name="SolarLayout">
          <a href="#home" />
        </SiteLogo>
      }
      action={
        <Button variant="secondary" size="sm">
          Sign in
        </Button>
      }
    >
      <SiteNavLink href="#help">Help</SiteNavLink>
    </SiteNav>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("banner");
    await expect(getComputedStyle(bar).backdropFilter).toContain("blur");
    await expect(canvas.getByRole("link", { name: "Help" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Sign in" })).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Open menu" }),
    ).toBeNull();
  },
});

export const MinimalMobile = Minimal.extend({ globals: atMobile });

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
/** The bar's content lines up with the page's sections. */
export const Desktop = meta.story({
  globals: atDesktop,
  render: (args) => (
    <>
      <DemoNav {...args} />
      <Section aria-label="Layouts">
        <p>Plan a solar plant.</p>
      </Section>
    </>
  ),
  play: async ({ canvas }) => {
    const bar = within(canvas.getByRole("banner"));
    const section = canvas
      .getByText("Plan a solar plant.")
      .getBoundingClientRect();
    await expect(
      bar.getByRole("link", { name: "SolarLayout" }).getBoundingClientRect()
        .left,
    ).toBe(section.left);
    await expect(
      bar.getByRole("button", { name: "Start free" }).getBoundingClientRect()
        .right,
    ).toBe(section.right);
  },
});
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
