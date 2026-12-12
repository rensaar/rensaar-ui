import { color, component } from "@rensaar/tokens";

type ColourName = keyof (typeof color)["light"];

/** A 1.4 component token in px, for comparing with computed sizes. */
export function token(name: keyof typeof component): number {
  const value = component[name];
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
 * Whether the page's CSS gives `className` a declaration under
 * `@media (pointer: coarse)`: touch sizing can't be switched on in a desktop
 * test browser, so check the rule exists instead.
 */
export function hasCoarseRule(className: string, property: string): boolean {
  const escaped = CSS.escape(className);
  const walk = (
    rules: CSSRuleList,
    inSelector: boolean,
    inCoarse: boolean,
  ): boolean => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        const sel = inSelector || rule.selectorText.includes(`.${escaped}`);
        if (sel && inCoarse && rule.style.getPropertyValue(property) !== "")
          return true;
        if (walk(rule.cssRules, sel, inCoarse)) return true;
      } else if (rule instanceof CSSMediaRule) {
        const coarse =
          inCoarse || rule.conditionText.includes("pointer: coarse");
        if (inSelector && coarse) {
          for (const inner of rule.cssRules) {
            if (
              inner instanceof CSSStyleRule &&
              inner.style.getPropertyValue(property) !== ""
            )
              return true;
          }
        }
        if (walk(rule.cssRules, inSelector, coarse)) return true;
      } else if (rule instanceof CSSGroupingRule) {
        if (walk(rule.cssRules, inSelector, inCoarse)) return true;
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
