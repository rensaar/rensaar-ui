import { layout } from "@rensaar/tokens";
import {
  Button,
  Container,
  Heading,
  Nav,
  NavBrand,
  NavLink,
  NavLinks,
  SkipLink,
  Text,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Navigation/Skip link",
  component: SkipLink,
  parameters: { layout: "fullscreen" },
  // A marketing page: the skip link first, then the top nav, then <main>.
  render: (args) => (
    <div className="relative">
      <SkipLink {...args} />
      <header>
        <Nav>
          <NavBrand asChild>
            <a href="#home" />
          </NavBrand>
          <NavLinks>
            <NavLink href="#features" current>
              Features
            </NavLink>
            <NavLink href="#pricing">Pricing</NavLink>
          </NavLinks>
          <Button variant="primary">Get started</Button>
        </Nav>
      </header>
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Container className="grid gap-3 py-8">
          <Heading level={1}>Page content</Heading>
          <Text>The skip link moves keyboard focus here.</Text>
        </Container>
      </main>
    </div>
  ),
});

export const WithNav = meta.story({
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    // Hidden until a keyboard reaches it: it comes before the brand and links.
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
    await expect(r.top).toBeLessThan(px(layout["target-touch"]));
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

export const Dark = meta.story({
  globals: { ...atDesktop, theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    await expect(skip).toHaveFocus();
    await expect(getComputedStyle(skip).backgroundColor).toBe(rgb("color-bg"));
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

export const Tablet = meta.story({ globals: atTablet });

export const Desktop = meta.story({ globals: atDesktop });
