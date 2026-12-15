import { color, component, layout, size, space } from "@rensaar/tokens";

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
