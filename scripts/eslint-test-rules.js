// @ts-check
// Two rules that keep docs/TESTING.md true. For this repo only: they are not in
// the published @rensaar/eslint-config.
//   - testing/no-class-checks: a test measures what people get, not class names.
//   - testing/no-story-copies: a story that repeats another is not a test, and
//     `!test` is only for a story that another one covers.

/** @typedef {import("estree").Node} Node */
/** @typedef {import("estree").ObjectExpression} ObjectExpression */

const CLASS_READS = new Set(["toHaveClass", "classList", "className"]);

/** @type {import("eslint").Rule.RuleModule} */
const noClassChecks = {
  meta: {
    type: "problem",
    messages: {
      classCheck:
        "This checks a class name, which repeats the code. Check what people get: measure it in a story (docs/TESTING.md).",
    },
    schema: [],
  },
  create(context) {
    return {
      MemberExpression(node) {
        if (
          node.property.type === "Identifier" &&
          CLASS_READS.has(node.property.name)
        )
          context.report({ node: node.property, messageId: "classCheck" });
      },
      CallExpression(node) {
        const [first] = node.arguments;
        if (
          node.callee.type === "MemberExpression" &&
          node.callee.property.type === "Identifier" &&
          /^(?:getAttribute|toHaveAttribute)$/.test(
            node.callee.property.name,
          ) &&
          first?.type === "Literal" &&
          first.value === "class"
        )
          context.report({ node: first, messageId: "classCheck" });
      },
    };
  },
};

/**
 * @typedef {object} Story
 * @property {Node} node
 * @property {string} name
 * @property {Map<string, string>} props
 * @property {string} look what it renders, without its width, theme, tags and checks
 * @property {string} play its checks, or "" when it has none
 * @property {boolean} tested
 * @property {boolean} pinned whether it sets a width or a theme
 * @property {boolean} pinsTheme
 * @property {number[]} rank the story with the lowest rank is the original
 */

/** @type {import("eslint").Rule.RuleModule} */
const noStoryCopies = {
  meta: {
    type: "problem",
    messages: {
      copy: '"{{name}}" shows what "{{original}}" shows and checks nothing more. Check what its width changes, or mark it tags: ["!test"] (docs/TESTING.md).',
      pinnedTheme:
        '"{{name}}" pins a theme, but every tested story already runs in both. Mark it tags: ["!test"] or let the theme go (docs/TESTING.md).',
      untested:
        '"{{name}}" is marked !test, but no tested story has the same content and checks (docs/TESTING.md).',
    },
    schema: [],
  },
  create(context) {
    const text = (/** @type {Node} */ node) =>
      context.sourceCode
        .getTokens(node)
        .map((t) => t.value)
        .join(" ");
    /** @type {Story[]} */
    const stories = [];
    return {
      ExportNamedDeclaration(node) {
        if (node.declaration?.type !== "VariableDeclaration") return;
        for (const { id, init } of node.declaration.declarations) {
          if (
            id.type !== "Identifier" ||
            init?.type !== "CallExpression" ||
            init.callee.type !== "MemberExpression" ||
            init.callee.property.type !== "Identifier" ||
            !/^(?:story|extend)$/.test(init.callee.property.name)
          )
            continue;
          const [arg] = init.arguments;
          /** @type {Map<string, string>} */
          const props = new Map();
          if (arg?.type === "ObjectExpression")
            for (const p of arg.properties)
              if (p.type === "Property" && p.key.type === "Identifier")
                props.set(p.key.name, text(p.value));
              else props.set(text(p), "");
          // `Card.input.render` is whatever Card renders.
          for (const [key, value] of props) {
            const [, from, part] =
              /^(\w+) \. input \. (\w+)$/.exec(value) ?? [];
            const borrowed = stories.find((s) => s.name === from);
            if (borrowed && part === key)
              props.set(key, borrowed.props.get(key) ?? value);
          }
          const globals = props.get("globals") ?? "";
          const look = [...props]
            .filter(([k]) => !/^(?:play|globals|tags|name)$/.test(k))
            .sort(([a], [b]) => (a < b ? -1 : 1));
          stories.push({
            node: id,
            name: id.name,
            props,
            look: text(init.callee) + JSON.stringify(look),
            play: props.get("play") ?? "",
            tested: !/["']!test["']/.test(props.get("tags") ?? ""),
            pinned: globals !== "",
            pinsTheme: /\btheme :/.test(globals),
            rank: [
              globals ? 1 : 0,
              id.name === "Card" ? 0 : 1,
              globals.includes("atMobile") ? 0 : 1,
              stories.length,
            ],
          });
        }
      },
      "Program:exit"() {
        for (const s of stories) {
          const same = stories.filter(
            (o) =>
              o !== s &&
              o.tested &&
              o.look === s.look &&
              // A story at one width doesn't stand in for the normal one.
              (s.pinned || !o.pinned) &&
              (s.play === "" || o.play === s.play),
          );
          const data = { name: s.name };
          if (!s.tested) {
            if (same.length === 0)
              context.report({ node: s.node, messageId: "untested", data });
            continue;
          }
          const original = same.find(
            (o) => (s.play === "" && o.play !== "") || before(o.rank, s.rank),
          );
          if (original)
            context.report({
              node: s.node,
              messageId: "copy",
              data: { ...data, original: original.name },
            });
          else if (s.pinsTheme)
            context.report({ node: s.node, messageId: "pinnedTheme", data });
        }
      },
    };
  },
};

/**
 * @param {number[]} a
 * @param {number[]} b
 */
function before(a, b) {
  const i = a.findIndex((n, at) => n !== b[at]);
  return i !== -1 && (a[i] ?? 0) < (b[i] ?? 0);
}

export const testing = {
  rules: {
    "no-class-checks": noClassChecks,
    "no-story-copies": noStoryCopies,
  },
};
