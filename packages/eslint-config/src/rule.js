// @ts-check
// rensaar/no-literals: a design value is written once, in
// design/web-ds/tokens.json, and used everywhere else by name. Errors:
//   - arbitrary Tailwind values:        p-[13px], bg-[#fff], w-(--x), [mask:none]
//   - colour literals:                  #1f6db9, rgb(…), hsl(…), oklch(…)
//   - px, rem and ms literals:          "12px", `${n}px`
//   - steps off the 4px grid:           p-7, gap-9, w-11
//   - the raw colour ramps:             bg-brand-600
//   - Tailwind numbers with no token:   duration-200, z-50, opacity-50, border-4
//   - raw numbers in style objects:     style={{ padding: 12 }}
//   - in apps, component measurements:  max-w-dialog-width-md
// In CSS files (the `css` preset) it reads declarations, @apply and the widths in
// @media and @container the same way.
// Brackets in a variant are selectors, not values, so [&_svg]:block is fine.
import { componentTokens, spacingSteps } from "./tokens.generated.js";

const STEPS = new Set(["0", ...spacingSteps]);
const SPACING =
  /^(?:[pm][xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|scroll-[pm][xytrblse]?|w|h|size|(?:min|max)-[wh]|basis|indent|translate-[xy])-(\d+(?:\.\d+)?)$/;
/** Utilities Tailwind builds from any number, and the numbers that mean "none" or "all". */
const NUMERIC = [
  { re: /^(?:duration|delay)-(\d+)$/, ok: new Set(["0"]) },
  { re: /^z-(\d+)$/, ok: new Set(["0", "1"]) },
  { re: /^opacity-(\d+)$/, ok: new Set(["0", "100"]) },
  {
    re: /^(?:border(?:-[xytrblse])?|divide-[xy]|ring|inset-ring|outline|outline-offset|stroke|underline-offset|scale(?:-[xy])?|leading|backdrop-saturate|saturate)-(\d+)$/,
    ok: new Set(["0"]),
  },
];
const RAMP = /-(?:brand|neutral|success|warning|danger)-\d{2,3}(?:\/|$)/;
// A whole class in brackets is a CSS declaration ([mask:none]); without a colon
// it is a DOM selector in a test ([data-status]).
const ARBITRARY = /^\[[\w-]+:.+\]$|-\[.+\]|-\(.+\)$/;
// Not a link to a part of the page, such as #add-client.
const COLOUR =
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(/;
const UNIT = /(?:^|[^\w-])-?\d*\.?\d+(?:px|rem|ms)\b/;
const COMPONENT = new Set(componentTokens);
/** var(--rw-brand-600): the raw ramp behind the semantic colours. */
const CSS_RAMP = /--rw-(?:brand|neutral|success|warning|danger)-\d{2,3}\b/;

/** "tablet:hover:-mt-5!" → "mt-5": the utility without variants, sign or importance. */
/** @param {string} cls */
function utilityOf(cls) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < cls.length; i++) {
    const c = cls[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) start = i + 1;
  }
  return cls.slice(start).replace(/^[-!]+|!$/g, "");
}

/**
 * @param {string} text
 * @param {boolean} app
 */
function problemsIn(text, app) {
  /** @type {{ messageId: string, data?: Record<string, string> }[]} */
  const found = [];
  if (COLOUR.test(text)) found.push({ messageId: "colour" });
  if (UNIT.test(text)) found.push({ messageId: "unit" });
  for (const cls of text.split(/\s+/)) {
    const u = utilityOf(cls);
    const data = { cls };
    if (/^[a-z[]/.test(u) && ARBITRARY.test(u) && !/\s/.test(u))
      found.push({ messageId: "arbitrary", data });
    const step = SPACING.exec(u)?.[1];
    if (step !== undefined && !STEPS.has(step))
      found.push({ messageId: "offGrid", data });
    if (/^[a-z]/.test(u) && RAMP.test(u))
      found.push({ messageId: "ramp", data });
    for (const { re, ok } of NUMERIC) {
      const n = re.exec(u)?.[1];
      if (n !== undefined && !ok.has(n))
        found.push({ messageId: "number", data });
    }
    if (app) {
      const value = u.replace(
        /^(?:(?:min|max)-[wh]|gap(?:-[xy])?|[pm][xytrblse]?|size|[wh]|inset(?:-[xy])?|top|right|bottom|left|basis)-/,
        "",
      );
      if (value !== u && COMPONENT.has(value))
        found.push({ messageId: "component", data });
    }
  }
  return found;
}

/** @type {import("eslint").Rule.RuleModule} */
export const noLiterals = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Use design tokens by name: no colour, size, duration or layer literals.",
    },
    schema: [
      {
        type: "object",
        properties: { app: { type: "boolean" } },
        additionalProperties: false,
      },
    ],
    messages: {
      arbitrary: "{{cls}} is an arbitrary value: use a token utility.",
      colour:
        "Colour literal: use a colour utility (bg-surface, text-muted, border-control).",
      unit: "px, rem or ms literal: use a spacing, size or duration token.",
      offGrid: `{{cls}} is off the spacing grid (${["0", ...spacingSteps].join(" ")}).`,
      ramp: "{{cls}} uses a raw colour ramp: use a semantic colour (bg-brand, text-danger).",
      number:
        "{{cls}} has no token: use a named one (duration-base, z-modal) or a semantic colour.",
      component:
        "{{cls}} is a component's own measurement: use the component, or a spacing or size token.",
      cssRamp:
        "Raw colour ramp: use a semantic colour (--rw-color-brand, --rw-color-text).",
      cssComponent:
        "{{name}} is a component's own measurement: use the component, or a spacing or size token.",
      cssNumber: "{{name}} takes a token: var(--rw-z-modal).",
      styleNumber:
        "Raw number in a style object: use a utility, or a token from @rensaar/tokens.",
    },
  },
  create(context) {
    const app = context.options[0]?.app === true;
    /**
     * @param {import("estree").Node} node
     * @param {string} text
     */
    const check = (node, text) => {
      for (const p of problemsIn(text, app)) context.report({ node, ...p });
    };
    /** @param {any} obj */
    const checkStyle = (obj) => {
      if (obj?.type !== "ObjectExpression") return;
      for (const prop of obj.properties)
        if (
          prop.type === "Property" &&
          prop.value.type === "Literal" &&
          typeof prop.value.value === "number" &&
          prop.value.value !== 0
        )
          context.report({ node: prop.value, messageId: "styleNumber" });
    };
    return {
      /** @param {any} node */
      Apply(node) {
        check(node, node.text);
      },
      /** @param {any} node */
      Condition(node) {
        if (UNIT.test(node.text)) context.report({ node, messageId: "unit" });
      },
      /** @param {any} node */
      Declaration(node) {
        const { name, text } = node;
        if (COLOUR.test(text)) context.report({ node, messageId: "colour" });
        if (UNIT.test(text)) context.report({ node, messageId: "unit" });
        if (CSS_RAMP.test(text)) context.report({ node, messageId: "cssRamp" });
        for (const [, token] of text.matchAll(/--rw-([\w-]+)/g))
          if (app && COMPONENT.has(token))
            context.report({
              node,
              messageId: "cssComponent",
              data: { name: `--rw-${token}` },
            });
        if (
          /^(?:z-index|opacity)$/.test(name) &&
          !/^(?:[01]|var\(.*|[a-z-]+)$/.test(text)
        )
          context.report({ node, messageId: "cssNumber", data: { name } });
      },
      Literal(node) {
        if (typeof node.value !== "string") return;
        const parent = /** @type {any} */ (node).parent;
        if (/^(?:Import|Export(?:All|Named))/.test(parent?.type)) return;
        check(node, node.value);
      },
      TemplateLiteral(node) {
        node.quasis.forEach((q, i) => {
          const text = q.value.cooked ?? q.value.raw;
          check(q, text);
          if (i > 0 && /^(?:px|rem|ms)\b/.test(text))
            context.report({ node: q, messageId: "unit" });
        });
      },
      Property(node) {
        const key = /** @type {any} */ (node.key);
        if ((key.name ?? key.value) === "style") checkStyle(node.value);
      },
      /** @param {any} node */
      JSXAttribute(node) {
        if (
          node.name?.name === "style" &&
          node.value?.type === "JSXExpressionContainer"
        )
          checkStyle(node.value.expression);
      },
    };
  },
};
