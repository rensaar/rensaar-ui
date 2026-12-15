// @ts-check
// Just enough CSS for rensaar/no-literals, as an ESLint language: the value of
// every declaration, what @apply takes, and the conditions of @media and
// @container. Comments, strings, url()s and selectors hold no design values.

/** @typedef {{ type: string, range: [number, number], text?: string, name?: string, children?: Node[] }} Node */

/** Blanks out what can't hold a value, keeping every character's place. */
/** @param {string} text */
const blank = (text) =>
  text.replace(
    /\/\*[\s\S]*?(?:\*\/|$)|url\(\s*[^"')]*\)|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g,
    (s) => s.replace(/[^\n\r]/g, " "),
  );

/**
 * @param {string} text
 * @returns {Node}
 */
function parse(text) {
  const code = blank(text);
  /** @type {Node[]} */
  const children = [];
  let start = 0;
  let depth = 0;
  /**
   * @param {number} end
   * @param {boolean} opens
   */
  const part = (end, opens) => {
    const raw = code.slice(start, end);
    const body = raw.trim();
    const from = start + raw.length - raw.trimStart().length;
    start = end + 1;
    if (body === "") return;
    const range = /** @type {[number, number]} */ ([from, from + body.length]);
    const at = /^@([\w-]+)\s*([\s\S]*)$/.exec(body);
    const declaration = /^([\w-]+)\s*:\s*([\s\S]+)$/.exec(body);
    if (at?.[1] === "apply")
      children.push({ type: "Apply", range, text: at[2] ?? "" });
    else if (at && opens && /^(?:media|container)$/.test(at[1] ?? ""))
      children.push({ type: "Condition", range, text: at[2] ?? "" });
    else if (!at && !opens && declaration)
      children.push({
        type: "Declaration",
        range,
        name: declaration[1] ?? "",
        text: declaration[2] ?? "",
      });
  };
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === "(") depth++;
    else if (c === ")") depth = Math.max(0, depth - 1);
    else if (c === "{") part(i, true);
    else if (c === "}" || (c === ";" && depth === 0)) part(i, false);
    // A bracket left open doesn't swallow the rest of the file.
    if (c === "{" || c === "}") depth = 0;
  }
  part(code.length, false);
  return { type: "StyleSheet", range: [0, text.length], children };
}

/** What ESLint asks of a file: its text, its nodes and where they are. */
class CssSourceCode {
  /**
   * @param {string} text
   * @param {Node} ast
   */
  constructor(text, ast) {
    this.text = text;
    this.ast = ast;
    this.lines = text.split(/\r\n|\n|\r/);
    this.starts = [
      0,
      ...[...text.matchAll(/\r\n|\n|\r/g)].map((m) => m.index + m[0].length),
    ];
  }

  /** @param {Node} node */
  getRange(node) {
    return node.range;
  }

  /** @param {number} index */
  getLocFromIndex(index) {
    const after = this.starts.findIndex((s) => s > index);
    const line = after === -1 ? this.starts.length : after;
    return { line, column: index - (this.starts[line - 1] ?? 0) };
  }

  /** @param {Node} node */
  getLoc(node) {
    return {
      start: this.getLocFromIndex(node.range[0]),
      end: this.getLocFromIndex(node.range[1]),
    };
  }

  /** @param {Node} [node] */
  getText(node) {
    return node ? this.text.slice(...node.range) : this.text;
  }

  *traverse() {
    const visit = (/** @type {Node} */ target, /** @type {1 | 2} */ phase) => ({
      kind: 1,
      type: "visit",
      target,
      phase,
      args: [target],
    });
    yield visit(this.ast, 1);
    for (const node of this.ast.children ?? []) {
      yield visit(node, 1);
      yield visit(node, 2);
    }
    yield visit(this.ast, 2);
  }
}

/** @type {any} */
export const cssLanguage = {
  fileType: "text",
  lineStart: 1,
  columnStart: 0,
  nodeTypeKey: "type",
  visitorKeys: {
    StyleSheet: ["children"],
    Apply: [],
    Condition: [],
    Declaration: [],
  },
  validateLanguageOptions() {
    // It takes none.
  },
  /** @param {{ body: string }} file */
  parse: (file) => ({ ok: true, ast: parse(file.body) }),
  /**
   * @param {{ body: string }} file
   * @param {{ ast: Node }} result
   */
  createSourceCode: (file, { ast }) => new CssSourceCode(file.body, ast),
};
