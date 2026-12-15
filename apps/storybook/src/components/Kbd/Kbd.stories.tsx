import { Kbd, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Kbd",
  component: Kbd,
  args: { children: "⌘K" },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const key = canvas.getByText("⌘K");
    await expect(key.tagName).toBe("KBD");
    const s = getComputedStyle(key);
    await expect(px(s.fontSize)).toBe(11);
    await expect(s.fontFamily).toContain("Inter");
    await expect(s.color).toBe(rgb("color-text-muted"));
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(px(s.borderTopLeftRadius)).toBeGreaterThan(0);
  },
});

export const Word = meta.story({ args: { children: "Esc" } });

/** Keys pressed one after the other, each in its own cap. */
export const Sequence = meta.story({
  render: () => (
    <span className="inline-flex items-center gap-1">
      <Kbd>G</Kbd>
      <Kbd>P</Kbd>
    </span>
  ),
});

const Sentence = () => (
  <Text>
    Press <Kbd>⌘K</Kbd> to search and <Kbd>Esc</Kbd> to close.
  </Text>
);
export const InSentence = meta.story({ render: Sentence });

export const Mobile = meta.story({ render: Sentence, globals: atMobile });
export const Tablet = meta.story({ render: Sentence, globals: atTablet });
export const Desktop = meta.story({ render: Sentence, globals: atDesktop });
