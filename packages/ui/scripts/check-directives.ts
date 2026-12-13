// "use client" must survive the build (ARCHITECTURE §10, ADR 0005): every
// built module whose source starts with the directive starts with it too,
// and no other built module does. Run after `pnpm build`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = join(import.meta.dirname, "..");
const DIRECTIVE = '"use client";';

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    if (!/\.tsx?$/.test(e.name) || /\.(test|stories)\.tsx?$/.test(e.name))
      return [];
    if (e.name === "test-setup.ts") return [];
    return [p];
  });
}

const problems: string[] = [];
let client = 0;
const files = sources(join(root, "src"));
for (const src of files) {
  const rel = relative(join(root, "src"), src);
  const out = join(root, "dist", rel.replace(/\.tsx?$/, ".js"));
  if (!existsSync(out)) {
    problems.push(
      `${rel}: no built file at dist/${relative(join(root, "dist"), out)}`,
    );
    continue;
  }
  const wants = readFileSync(src, "utf8").startsWith(DIRECTIVE);
  const has = readFileSync(out, "utf8").startsWith(DIRECTIVE);
  if (wants) client++;
  if (wants && !has) problems.push(`${rel}: the build dropped "use client"`);
  if (!wants && has) problems.push(`${rel}: the build added "use client"`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `"use client" kept in ${String(client)} of ${String(files.length)} built modules, and only there.`,
);
