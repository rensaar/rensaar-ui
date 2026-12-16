// pnpm design:import <folder>: replaces design/web-ds/ with an approved
// version of the Rensaar Web Design System. Name the version in
// design/web-ds.json first. See docs/TOKENS.md.
import { cpSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import {
  checksum,
  FONTS,
  MARKS,
  PIN,
  readBundle,
  readPin,
  readRelease,
  REFERENCE,
  releaseProblems,
} from "../packages/tokens/build/reference.ts";

/** What the repo needs. Not the screenshots and the viewer: 19 MB a version. */
const KEEP = [
  "release.json",
  "tokens.json",
  "tokens.css",
  "README.md",
  "design-system.json",
  "components",
  "assets",
];

const folder = process.argv[2];
if (!folder) {
  console.error("Usage: pnpm design:import <the design system's folder>");
  process.exit(1);
}
const from = resolve(process.env.INIT_CWD ?? ".", folder);
const { version } = readPin();
const bundle = readBundle(from);
if (bundle.version !== version) {
  console.error(
    `${from} is version ${bundle.version}, but design/web-ds.json asks for ${version}.`,
  );
  process.exit(1);
}
// The design system's own record of what it published, checked file by file.
const problems = releaseProblems(from);
if (problems.length > 0) {
  console.error(
    `${from} doesn't match its release.json:\n- ${problems.join("\n- ")}`,
  );
  process.exit(1);
}
const { artifactVersion } = readRelease(from);

const copy = (source: string, target: string) => {
  cpSync(source, target, {
    recursive: true,
    filter: (path) => basename(path) !== ".DS_Store",
  });
};
rmSync(REFERENCE, { recursive: true, force: true });
for (const name of KEEP) copy(join(from, name), join(REFERENCE, name));
// The fonts and marks ship in @rensaar/tokens, so they are kept only there.
for (const { file } of bundle.type.fonts)
  copy(join(from, file), join(FONTS, basename(file)));
const marks = join(from, "assets", "brand-mark");
for (const name of readdirSync(marks).filter((n) => n.endsWith(".svg")))
  copy(join(marks, name), join(MARKS, name));

writeFileSync(
  PIN,
  `${JSON.stringify({ version, artifactVersion, sha256: checksum() }, null, 2)}\n`,
);
console.log(
  `Imported ${bundle.name} ${version} (artifact version ${artifactVersion}). Now run pnpm tokens.`,
);
