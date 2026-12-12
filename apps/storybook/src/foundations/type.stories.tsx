import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { Families, TypeScale } from "./type";

const meta = preview.meta({ title: "Foundations/Type" });

export const FontFamilies = meta.story({
  render: () => <Families />,
  // The self-hosted fonts load through the bundler exactly as in an app.
  play: async () => {
    for (const face of [
      '600 1em "Barlow Condensed"',
      '400 1em "Barlow"',
      '500 1em "Barlow Semi Condensed"',
      '400 1em "Hind"',
      '400 1em "JetBrains Mono"',
    ]) {
      const loaded = await document.fonts.load(face, "Aa₹");
      await expect(loaded.length, face).toBeGreaterThan(0);
      for (const f of loaded) await expect(f.status, face).toBe("loaded");
    }
  },
});
export const TextStyles = meta.story({ render: () => <TypeScale /> });
