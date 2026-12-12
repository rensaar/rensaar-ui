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
  <Container data-testid="container">
    <div className="border border-divider p-3">
      <Text variant="caption" tone="muted">
        Page content sits inside the page margins, at most container-max wide.
      </Text>
    </div>
  </Container>
);

const margin = (el: HTMLElement) => getComputedStyle(el).paddingLeft;

export const Default = meta.story({ render: Demo });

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
  },
});
