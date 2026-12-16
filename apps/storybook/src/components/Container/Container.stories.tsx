import { layout } from "@rensaar/tokens";
import { Container, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Layout/Container",
  component: Container,
});

const Demo = () => (
  <Container data-testid="container" className="bg-subtle py-4">
    <div className="rounded-md border border-default bg-surface p-3">
      <Text variant="sm" tone="muted">
        Page content sits inside the page margins, at most 1200px wide.
      </Text>
    </div>
  </Container>
);

const margin = (el: HTMLElement) => getComputedStyle(el).paddingLeft;

export const Default = meta.story({
  render: Demo,
  play: async ({ canvas }) => {
    const container = canvas.getByTestId("container");
    await expect(getComputedStyle(container).maxWidth).toBe(
      layout["container-app"],
    );
    // Its own element, round the content.
    await expect(canvas.getByText(/^Page content/).parentElement).not.toBe(
      container,
    );
  },
});

/** On your own element, such as the page's `<main>`. */
export const AsMain = meta.story({
  render: () => (
    <Container asChild>
      <main>
        <Text>The page’s main content.</Text>
      </main>
    </Container>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole("main")).maxWidth).toBe(
      layout["container-app"],
    );
  },
});

export const Mobile = meta.story({
  render: Demo,
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(margin(canvas.getByTestId("container"))).toBe(
      layout["page-margin-mobile"],
    );
  },
});

export const Tablet = meta.story({
  render: Demo,
  globals: atTablet,
  play: async ({ canvas }) => {
    await expect(margin(canvas.getByTestId("container"))).toBe(
      layout["page-margin-tablet"],
    );
  },
});

export const Desktop = meta.story({
  render: Demo,
  globals: atDesktop,
  play: async ({ canvas }) => {
    await expect(margin(canvas.getByTestId("container"))).toBe(
      layout["page-margin-desktop"],
    );
    // Narrower than the page, so it sits in the middle.
    const box = canvas.getByTestId("container").getBoundingClientRect();
    await expect(box.left).toBeGreaterThan(0);
    await expect(box.left).toBeCloseTo(
      document.documentElement.clientWidth - box.right,
      0,
    );
  },
});
