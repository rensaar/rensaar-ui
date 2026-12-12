// @ts-check
// Rensaar lint guards (ARCHITECTURE §6.6). Component code uses only theme
// utilities generated from the design system's tokens, so these are errors:
//   - arbitrary Tailwind values or properties:   p-[13px], bg-[#fff], [mask:none]
//   - colour literals:                           #496b8c, rgb(…), hsl(…), oklch(…)
//   - px literals:                               "12px"
//   - spacing and sizing steps off the token scale (0 1 2 3 4 6 8): p-5, gap-7, w-12
//   - raw numbers in style objects:              style={{ padding: 12 }}
// A real exception is rare: disable the rule on that line and say why.

const ALLOWED_STEPS = new Set(["0", "1", "2", "3", "4", "6", "8"]);

const SPACING_UTILITIES = [
  "p",
  "px",
  "py",
  "pt",
  "pr",
  "pb",
  "pl",
  "ps",
  "pe",
  "m",
  "mx",
  "my",
  "mt",
  "mr",
  "mb",
  "ml",
  "ms",
  "me",
  "gap",
  "gap-x",
  "gap-y",
  "space-x",
  "space-y",
  "inset",
  "inset-x",
  "inset-y",
  "top",
  "right",
  "bottom",
  "left",
  "start",
  "end",
  "scroll-p",
  "scroll-px",
  "scroll-py",
  "scroll-m",
  "scroll-mx",
  "scroll-my",
  "w",
  "h",
  "size",
  "min-w",
  "min-h",
  "max-w",
  "max-h",
  "basis",
  "indent",
  "translate-x",
  "translate-y",
];

// e.g. "tablet:-mt-5" → utility "mt", step "5"
const SPACING_CLASS = new RegExp(
  `^(?:[\\w@\\-\\[\\]=&>*:]*:)?-?(${SPACING_UTILITIES.map((u) => u.replace("-", "\\-")).join("|")})-(\\d+(?:\\.\\d+)?)$`,
);
const ARBITRARY =
  /(?:^|[\s:"'`])-?[\w-]*-\[[^\]\s]+\]|(?:^|[\s:"'`])\[[a-z-]+:[^\]\s]+\]/;
const COLOUR =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(/;
const PX = /\b\d+(?:\.\d+)?px\b/;

/** @param {string} text */
function problemsIn(text) {
  /** @type {{ messageId: string, data?: Record<string, string> }[]} */
  const found = [];
  if (ARBITRARY.test(text)) found.push({ messageId: "arbitrary" });
  if (COLOUR.test(text)) found.push({ messageId: "colour" });
  if (PX.test(text)) found.push({ messageId: "px" });
  for (const cls of text.split(/\s+/)) {
    const m = SPACING_CLASS.exec(cls);
    if (m && m[2] !== undefined && !ALLOWED_STEPS.has(m[2])) {
      found.push({ messageId: "offScale", data: { cls } });
    }
  }
  return found;
}

/** @type {import("eslint").Rule.RuleModule} */
const noOffBrandStyles = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Only theme utilities generated from the Rensaar Design System tokens: no arbitrary values, literals or off-scale steps.",
    },
    schema: [],
    messages: {
      arbitrary:
        "Arbitrary Tailwind value or property: use a theme utility generated from the tokens.",
      colour:
        "Colour literal: use a colour utility (bg-bg, text-ink, border-control, …).",
      px: "px literal: use the spacing scale or a size token (min-h-touch, …).",
      offScale:
        "{{cls}} is off the design system's spacing scale (steps 0 1 2 3 4 6 8).",
      styleNumber:
        "Raw number in a style object: use theme utilities, or a token from @rensaar/tokens.",
    },
  },
  create(context) {
    /**
     * @param {import("estree").Node} node
     * @param {string} text
     */
    const check = (node, text) => {
      for (const p of problemsIn(text)) context.report({ node, ...p });
    };
    /** @param {import("estree").Node | null | undefined} node */
    const isModuleSource = (node) =>
      node?.type === "ImportDeclaration" ||
      node?.type === "ExportAllDeclaration" ||
      node?.type === "ExportNamedDeclaration" ||
      node?.type === "ImportExpression";
    /** @param {any} obj */
    const checkStyleObject = (obj) => {
      if (obj?.type !== "ObjectExpression") return;
      for (const prop of obj.properties) {
        if (
          prop.type === "Property" &&
          prop.value.type === "Literal" &&
          typeof prop.value.value === "number" &&
          prop.value.value !== 0
        ) {
          context.report({ node: prop.value, messageId: "styleNumber" });
        }
      }
    };
    return {
      Literal(node) {
        if (typeof node.value !== "string") return;
        if (isModuleSource(/** @type {any} */ (node).parent)) return;
        check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked ?? node.value.raw);
      },
      Property(node) {
        const key = node.key;
        const name =
          key.type === "Identifier"
            ? key.name
            : key.type === "Literal"
              ? key.value
              : undefined;
        if (name === "style") checkStyleObject(node.value);
      },
      /** @param {any} node */
      JSXAttribute(node) {
        if (
          node.name?.name === "style" &&
          node.value?.type === "JSXExpressionContainer"
        )
          checkStyleObject(node.value.expression);
      },
    };
  },
};

export default {
  meta: { name: "eslint-plugin-rensaar" },
  rules: { "no-off-brand-styles": noOffBrandStyles },
};
