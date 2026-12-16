import { textStyle } from "@rensaar/tokens";
import { Amount, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Amount",
  component: Amount,
  args: { value: 482500 },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const el = canvas.getByText("₹ 4,82,500");
    await expect(el).toHaveAttribute("value", "482500");
    const s = getComputedStyle(el);
    await expect(s.fontSize).toBe(textStyle["text-md"].fontSize);
    await expect(s.fontFamily).toContain("Inter");
    await expect(s.fontVariantNumeric).toBe("tabular-nums");
    // The symbol never parts from its number at the end of a line.
    await expect(s.whiteSpace).toBe("nowrap");
  },
});

export const Lakhs = meta.story({ args: { value: 1240000 } });
export const Crores = meta.story({ args: { value: 123456789 } });
export const Decimals = meta.story({
  args: { value: 1250.5, fractionDigits: 2 },
});
export const Negative = meta.story({
  args: { value: -1250 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("−₹ 1,250")).toBeVisible();
  },
});
/** For a column whose heading already names the currency. */
export const WithoutSymbol = meta.story({ args: { symbol: false } });

export const Total = meta.story({
  args: { value: 1818500, strong: true },
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText("₹ 18,18,500"));
    await expect(s.fontWeight).toBe("600");
    await expect(s.color).toBe(rgb("color-text-strong"));
  },
});

/** Digits share one width, so amounts line up at the right edge. */
export const InAColumn = meta.story({
  render: () => (
    <div className="inline-flex flex-col items-end gap-1">
      <Amount value={482500} />
      <Amount value={1118000} />
      <Amount value={218000} />
      <Amount value={1818500} strong />
    </div>
  ),
});

export const InSentence = meta.story({
  render: () => (
    <Text>
      The invoice comes to <Amount value={482500} />, due on 31 Dec 2026.
    </Text>
  ),
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
