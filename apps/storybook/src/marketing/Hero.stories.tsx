import { duration, easing } from "@rensaar/tokens";
import { Hero, heroSettleStyle } from "@rensaar/ui/marketing";
import { Button } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { rgb, token } from "../components/checks";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { px } from "../components/viewports";
import { DemoHero } from "./demo";

const meta = preview.meta({
  title: "Marketing/Hero",
  component: Hero,
  parameters: { bleed: true },
  args: { title: "Lay out a 100 MW solar plant before lunch" },
  render: (args) => <DemoHero {...args} />,
});

/** The glows that settle, each with its CSS animation. */
const settling = () =>
  document
    .getAnimations()
    .filter(
      (a): a is CSSAnimation =>
        a instanceof CSSAnimation && a.animationName.startsWith("rw-hero-"),
    );

/** Milliseconds from a computed time such as "4.375s". */
const ms = (time: string) => Number.parseFloat(time) * 1000;

/**
 * Each glow glides once into place over its share of `total` ms: by transform
 * only, with ease-drift, at once, held at both ends.
 */
const expectSettle = async (total: number) => {
  const shares = { brand: 1, teal: 0.875, sun: 0.9375 };
  const glows = settling();
  await expect(glows.map((a) => a.animationName).sort()).toEqual(
    Object.keys(shares)
      .map((g) => `rw-hero-settle-${g}`)
      .sort(),
  );
  for (const glow of glows) {
    const target = glow.effect instanceof KeyframeEffect && glow.effect.target;
    if (!(target instanceof HTMLElement)) throw new Error("no glow");
    const s = getComputedStyle(target);
    const share =
      shares[
        glow.animationName.replace("rw-hero-settle-", "") as keyof typeof shares
      ];
    await expect(ms(s.animationDuration)).toBeCloseTo(total * share, 3);
    await expect(s.animationTimingFunction).toBe(easing["ease-drift"]);
    await expect(s.animationIterationCount).toBe("1");
    await expect(s.animationFillMode).toBe("both");
    await expect(ms(s.animationDelay)).toBe(0);
    const moved = new Set(
      glow.effect instanceof KeyframeEffect
        ? glow.effect.getKeyframes().flatMap((k) => Object.keys(k))
        : [],
    );
    for (const key of ["offset", "computedOffset", "easing", "composite"])
      moved.delete(key);
    await expect([...moved]).toEqual(["transform"]);
  }
};

/** The hidden layers inside the hero drawn in `colour`. */
const layersIn = (root: HTMLElement, colour: Parameters<typeof rgb>[0]) =>
  [...root.querySelectorAll<HTMLElement>('[aria-hidden="true"]')].filter((el) =>
    getComputedStyle(el).backgroundImage.includes(rgb(colour)),
  );

/**
 * A pattern: one layer in `colour`, faded by its mask, and every line of text
 * inside the column it keeps clear for the headline.
 */
const drawsHeroPattern =
  (colour: "color-pattern-dot" | "color-pattern") =>
  async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const layers = layersIn(canvasElement, colour);
    await expect(layers).toHaveLength(1);
    for (const layer of layers)
      await expect(getComputedStyle(layer).maskImage).not.toBe("none");
    const hero = canvasElement.querySelector("section");
    if (!hero) throw new Error("no hero");
    const box = hero.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    const clear = token("hero-headline-measure") / 2;
    const text = hero.querySelectorAll("h1, p, a, button");
    await expect(text.length).toBeGreaterThan(0);
    for (const el of text) {
      const r = el.getBoundingClientRect();
      await expect(r.left).toBeGreaterThanOrEqual(middle - clear);
      await expect(r.right).toBeLessThanOrEqual(middle + clear);
    }
  };

/** Whether every rule that runs the settle sits under "no preference" for motion. */
const settlesOnlyWithMotion = () => {
  const found: boolean[] = [];
  const walk = (rules: CSSRuleList, motion: boolean) => {
    for (const rule of rules) {
      // A style rule, or (CSS nesting) the declarations a media query nested
      // inside a rule holds directly.
      if (
        (rule instanceof CSSStyleRule ||
          rule instanceof CSSNestedDeclarations) &&
        // The animation is written with var(), so read the text, not
        // animationName, which stays empty until it is computed.
        rule.style.animation.includes("hero-settle")
      )
        found.push(motion);
      if (rule instanceof CSSMediaRule)
        walk(
          rule.cssRules,
          motion ||
            rule.conditionText.includes(
              "prefers-reduced-motion: no-preference",
            ),
        );
      else if (rule instanceof CSSGroupingRule) walk(rule.cssRules, motion);
    }
  };
  for (const sheet of document.styleSheets) walk(sheet.cssRules, false);
  return found.length > 0 && found.every(Boolean);
};

/** The approved Hero card: no pattern, and the glows settle into place. */
export const Card = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(layersIn(canvasElement, "color-pattern-dot")).toEqual([]);
    await expect(layersIn(canvasElement, "color-pattern")).toEqual([]);
    await expectSettle(Number.parseFloat(duration["duration-hero-settle"]));
    await expect(settlesOnlyWithMotion()).toBe(true);
    // The ring is drawn over the glows.
    await userEvent.tab();
    await expect(
      getComputedStyle(document.activeElement ?? document.body).outlineColor,
    ).toBe(rgb("color-focus-ring-on-glow"));
    const title = canvas.getByRole("heading", { level: 1 });
    await expect(px(getComputedStyle(title).fontSize)).toBe(
      window.innerWidth >= 1024 ? 72 : window.innerWidth >= 600 ? 60 : 48,
    );
    await expect(
      canvas.getByRole("link", {
        name: "New Cable routing for central inverters",
      }),
    ).toBeVisible();
  },
});

/** Only the headline and a button: every other part is optional. */
export const TitleOnly = meta.story({
  render: () => (
    <Hero
      title="Size a battery beside any plant"
      actions={
        <Button variant="primary" size="xl">
          Start free trial
        </Button>
      }
    />
  ),
});

/** The glows start at rest: the dawn as one still layer. */
export const Still = meta.story({
  args: { motion: "still" },
  play: async ({ canvasElement }) => {
    await expect(settling()).toEqual([]);
    const dawn = layersIn(canvasElement, "color-glow-brand");
    await expect(dawn).toHaveLength(1);
    for (const layer of dawn) {
      const image = getComputedStyle(layer).backgroundImage;
      await expect(image).toContain(rgb("color-glow-teal"));
      await expect(image).toContain(rgb("color-glow-sun"));
    }
  },
});

/** The settle time is one setting round the page: here 2 seconds. */
export const SettleTime = meta.story({
  render: (args) => (
    <div style={heroSettleStyle(2000)}>
      <DemoHero {...args} />
    </div>
  ),
  play: () => expectSettle(2000),
});

/** Dots at the sides, framing the headline. */
export const Dots = meta.story({
  args: { pattern: "dots" },
  play: drawsHeroPattern("color-pattern-dot"),
});

/** A grid at the sides, framing the headline. */
export const Grid = meta.story({
  args: { pattern: "grid" },
  play: drawsHeroPattern("color-pattern"),
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
