import { Kbd, Shortcut, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Kbd",
  component: Kbd,
  args: { children: "R" },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const key = canvas.getByText("R");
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

/** The person's own keys: ⌘ K on a Mac, Ctrl K elsewhere. */
export const Combination = meta.story({
  render: () => <Shortcut keys="⌘K" />,
});

/** The same three shortcuts on each platform. */
export const Platforms = meta.story({
  render: () => (
    <div className="grid gap-3">
      {(["apple", "other"] as const).map((platform) => (
        <div key={platform} className="flex gap-4">
          <Shortcut platform={platform} keys="⌘E" />
          <Shortcut platform={platform} keys="⇧⌘Z" />
          <Shortcut platform={platform} keys="⌥⌫" />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("⌘")).toHaveLength(2);
    await expect(canvas.getAllByText("Ctrl")).toHaveLength(2);
    await expect(canvas.getByText("Backspace")).toBeVisible();
  },
});

/** Keys pressed one after the other. */
export const Sequence = meta.story({
  render: () => <Shortcut keys="G S" />,
});

const Sentence = () => (
  <Text>
    Press <Shortcut keys="⌘K" /> to search and <Kbd>Esc</Kbd> to close.
  </Text>
);
export const InSentence = meta.story({ render: Sentence });

export const Mobile = meta.story({
  tags: ["!test"],
  render: Sentence,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Sentence,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Sentence,
  globals: atDesktop,
});
