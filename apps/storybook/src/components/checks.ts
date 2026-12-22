import { color, component, layout, shadow, size, space } from "@rensaar/tokens";
import { expect } from "storybook/test";

const measures = { ...component, ...layout, ...size, ...space };

type ColourName = keyof (typeof color)["light"];

/** Once every opening or closing animation on the page is over. */
export async function settled(): Promise<void> {
  await Promise.all(
    document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
      .map((a) => a.finished.catch(() => undefined)),
  );
}

/** A component or size token in px, for comparing with computed sizes. */
export function token(name: keyof typeof measures): number {
  const value: string = measures[name];
  if (!value.endsWith("px")) throw new Error(`${name} is ${value}, not px`);
  return Number.parseFloat(value);
}

/**
 * A colour token in the form the browser reports computed colours, for the
 * theme the story is running in. The browser does the conversion, so any
 * colour the tokens hold (hex or rgba) compares exactly.
 */
export function rgb(name: ColourName): string {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  return computedColour(color[theme][name]);
}

/**
 * The decorative layers inside `root` drawn in a dark band's pattern colours:
 * the grid's lines or the dots. (A button's sheen can share a colour, but it
 * isn't a hidden layer.)
 */
export function bandPatterns(root: HTMLElement): HTMLElement[] {
  const colours = [
    rgb("color-pattern-line-on-inverse"),
    rgb("color-pattern-dot-on-inverse"),
  ];
  const layers = root.querySelectorAll<HTMLElement>('[aria-hidden="true"]');
  return [...layers].filter((el) => {
    const image = getComputedStyle(el).backgroundImage;
    return colours.some((c) => image.includes(c));
  });
}

/**
 * A story's `play`: the band has one pattern layer, drawn in `colour`, with
 * no opacity of its own to fade it.
 */
export const drawsBandPattern =
  (colour: "color-pattern-line-on-inverse" | "color-pattern-dot-on-inverse") =>
  async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
    const layers = bandPatterns(canvasElement);
    await expect(layers).toHaveLength(1);
    for (const layer of layers) {
      const style = getComputedStyle(layer);
      await expect(style.backgroundImage).toContain(rgb(colour));
      await expect(style.opacity).toBe("1");
    }
  };

type ShadowName = keyof (typeof shadow)["light"];
type Side = "Top" | "Right" | "Bottom" | "Left";

/** A shadow token as the browser reports it, for the theme the story runs in. */
export function computedShadow(name: ShadowName): string {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  return drawnShadow(shadow[theme][name]);
}

/** A ring outside an element, `width` from its edge, as the browser reports it. */
export function computedRing(
  colour: ColourName,
  width: "ring-step-edge" | "ring-halo",
): string {
  return drawnShadow(`0 0 0 ${component[width]} ${rgb(colour)}`);
}

function drawnShadow(value: string): string {
  const probe = document.createElement("div");
  probe.style.boxShadow = value;
  document.body.append(probe);
  const computed = getComputedStyle(probe).boxShadow;
  probe.remove();
  return computed;
}

/**
 * One edge for a surface with a shadow: its border is `color-border-elevated`
 * (the border in light, none in dark) on `sides`, and its shadow is `name`,
 * whose ring is the edge in dark.
 */
export async function expectElevatedEdge(
  el: HTMLElement,
  sides: readonly Side[],
  name: ShadowName,
): Promise<void> {
  const s = getComputedStyle(el);
  for (const side of sides)
    await expect(s.getPropertyValue(`border-${side.toLowerCase()}-color`)).toBe(
      rgb("color-border-elevated"),
    );
  // Tailwind puts empty layers in front for its rings; they draw nothing.
  const drawn = s.boxShadow
    .split(/,\s*(?![^(]*\))/)
    .filter((layer) => !layer.startsWith(transparent()))
    .join(", ");
  await expect(drawn).toBe(computedShadow(name));
}

/** No fill at all, as the browser reports it. */
export const transparent = (): string => computedColour("transparent");

function computedColour(value: string): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  document.body.append(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  return computed;
}

/**
 * Whether the page's CSS gives `className` a declaration of `property` under
 * a media query whose condition contains `condition`. Media features such as
 * a coarse pointer or reduced motion can't be switched on in the test
 * browser, so check the rule exists instead.
 */
export function hasMediaRule(
  className: string,
  condition: string,
  property = "transition-property",
): boolean {
  const escaped = CSS.escape(className);
  const walk = (
    rules: CSSRuleList,
    inSelector: boolean,
    inMedia: boolean,
  ): boolean => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        const sel = inSelector || rule.selectorText.includes(`.${escaped}`);
        if (sel && inMedia && rule.style.getPropertyValue(property) !== "")
          return true;
        if (walk(rule.cssRules, sel, inMedia)) return true;
      } else if (rule instanceof CSSMediaRule) {
        const media = inMedia || rule.conditionText.includes(condition);
        if (inSelector && media) {
          for (const inner of rule.cssRules) {
            // A style rule, or (CSS nesting) the declarations a media query
            // nested inside the class's own rule holds directly.
            if (
              (inner instanceof CSSStyleRule ||
                inner instanceof CSSNestedDeclarations) &&
              inner.style.getPropertyValue(property) !== ""
            )
              return true;
          }
        }
        if (walk(rule.cssRules, inSelector, media)) return true;
      } else if (rule instanceof CSSGroupingRule) {
        if (walk(rule.cssRules, inSelector, inMedia)) return true;
      }
    }
    return false;
  };
  return [...document.styleSheets].some((sheet) => {
    try {
      return walk(sheet.cssRules, false, false);
    } catch {
      return false; // a cross-origin sheet
    }
  });
}

/**
 * The computed value of `property` on `el` while `condition` holds: `":hover"`,
 * or a media feature such as `"pointer: coarse"`. A play function can't hover
 * for real or switch to a touch screen, so this finds the rules that would
 * apply to this element and tries them on. Undefined if there are none. A
 * `pseudo` element can't be tried on, so it gives the value as written.
 */
export function styleWhen(
  el: HTMLElement,
  condition: string,
  property: string,
  pseudo?: "::before" | "::after",
): string | undefined {
  // The state itself, not the same letters in a class name, which are escaped
  // (`\:hover\:`). The same goes for `&` below.
  const state = condition.startsWith(":")
    ? new RegExp(`(?<!\\\\)${condition}(?![\\w-])`, "g")
    : undefined;
  const rules: { style: CSSStyleDeclaration; weight: number }[] = [];
  const add = (style: CSSStyleDeclaration, selector: string) => {
    const own = pseudo ? selector.replaceAll(pseudo, "") : selector;
    if (pseudo && own === selector) return;
    if (!own.includes("::") && el.matches(own)) {
      // Near enough to specificity: its classes, attributes and states.
      const weight = own.match(/(?<!\\)(?:[.[]|:(?!is|where|:))/g)?.length ?? 0;
      rules.push({ style, weight });
    }
  };
  const walk = (list: CSSRuleList, parent: string, holds: boolean) => {
    for (const rule of list) {
      if (rule instanceof CSSStyleRule) {
        const own = rule.selectorText.replace(/(?<!\\)&/g, `:is(${parent})`);
        // As if the state held: `:is(*)` is true of every element.
        const selector = state ? own.replace(state, ":is(*)") : own;
        const met = holds || selector !== own;
        if (met) add(rule.style, selector);
        walk(rule.cssRules, selector, met);
      } else if (rule instanceof CSSNestedDeclarations) {
        if (holds) add(rule.style, parent);
      } else if (rule instanceof CSSMediaRule) {
        const met = !state && rule.conditionText.includes(condition);
        walk(rule.cssRules, parent, holds || met);
      } else if (rule instanceof CSSGroupingRule) {
        walk(rule.cssRules, parent, holds);
      }
    }
  };
  for (const sheet of document.styleSheets) walk(sheet.cssRules, "*", false);
  const found = rules.sort((a, b) => a.weight - b.weight).map((r) => r.style);
  const written = found
    .map((style) => style.getPropertyValue(property))
    .findLast((value) => value !== "");
  if (pseudo || written === undefined) return written;
  const before = el.style.cssText;
  el.style.transition = "none";
  for (const style of found)
    for (const name of style)
      el.style.setProperty(name, style.getPropertyValue(name));
  const value = getComputedStyle(el).getPropertyValue(property);
  // Put it back at once: a colour left to fade would be read halfway.
  el.style.cssText = `${before};transition:none`;
  void getComputedStyle(el).getPropertyValue(property);
  el.style.cssText = before;
  return value;
}

/** Whether `className` sets `property` under `@media (pointer: coarse)`. */
export const hasCoarseRule = (className: string, property: string): boolean =>
  hasMediaRule(className, "pointer: coarse", property);

/**
 * A choice control (checkbox, radio, switch) must take a click aimed at its
 * drawn part itself, the way Playwright's `check()` and a pointer do: the
 * topmost element at the centre of the drawn part is the native input.
 */
export function takesClicks(input: HTMLElement, drawn: HTMLElement): boolean {
  const r = drawn.getBoundingClientRect();
  return (
    document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === input
  );
}
