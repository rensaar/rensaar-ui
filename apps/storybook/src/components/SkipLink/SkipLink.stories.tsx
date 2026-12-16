import { Button, Container, Heading, SkipLink, Text } from "@rensaar/ui";
import { SiteLogo, SiteNav, SiteNavLink } from "@rensaar/ui/marketing";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Navigation/Skip link",
  component: SkipLink,
  parameters: { layout: "fullscreen" },
  // A public page: the skip link first, then the bar, then <main>.
  render: (args) => (
    <div className="relative">
      <SkipLink {...args} />
      <SiteNav
        variant="minimal"
        brand={
          <SiteLogo asChild name="SolarLayout">
            <a href="#home" />
          </SiteLogo>
        }
        action={<Button size="sm">Sign in</Button>}
      >
        <SiteNavLink href="#help">Help</SiteNavLink>
      </SiteNav>
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Container className="grid gap-3 py-8">
          <Heading level={1}>Page content</Heading>
          <Text>The skip link moves keyboard focus here.</Text>
        </Container>
      </main>
    </div>
  ),
});

/** The approved SkipLink card, on a page. */
export const Card = meta.story({
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    // Hidden until a keyboard reaches it: it comes before the brand and links.
    await expect(skip.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await userEvent.tab();
    await expect(skip).toHaveFocus();
    const s = getComputedStyle(skip);
    const r = skip.getBoundingClientRect();
    await expect(r.height).toBe(token("control-md"));
    await expect(s.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(s.color).toBe(rgb("color-text-strong"));
    await expect(s.boxShadow).not.toBe("none");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
    await expect(px(s.outlineWidth)).toBe(2);
    await expect(r.top).toBeLessThan(token("target-touch"));
    // Its target is <main>, which takes focus without a ring. (Following the
    // link would change the story frame's address, so the test focuses the
    // target the way the browser does.)
    const main = canvas.getByRole("main");
    await expect(skip).toHaveAttribute("href", `#${main.id}`);
    main.focus();
    await expect(main).toHaveFocus();
    await expect(getComputedStyle(main).outlineStyle).toBe("none");
    // Once focus leaves, it hides again.
    await expect(skip.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
});

export const Focused = meta.story({
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    await expect(skip).toHaveFocus();
    await expect(getComputedStyle(skip).backgroundColor).toBe(
      rgb("color-surface-raised"),
    );
  },
});

export const OtherWords = meta.story({
  args: { children: "Zum Inhalt" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole("link", { name: "Zum Inhalt" }),
    ).toHaveFocus();
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole("link", { name: "Skip to content" }),
    ).toHaveFocus();
  },
});

export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });

export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
