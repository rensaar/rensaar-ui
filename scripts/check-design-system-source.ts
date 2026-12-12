// pnpm check:design-system-source
//
// Fails if anything under packages/tokens/src/source/ differs from the hashes
// recorded by `pnpm sync:design-system` in IMPORTED_FROM.json: a file edited
// by hand, added, or removed (ARCHITECTURE §5).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type ImportManifest,
  listFiles,
  MANIFEST,
  SOURCE_DIR,
  sha256,
} from "./lib/design-system-source.ts";

const manifest = JSON.parse(
  readFileSync(join(SOURCE_DIR, MANIFEST), "utf8"),
) as ImportManifest;
const problems: string[] = [];
const onDisk = listFiles(SOURCE_DIR).filter((f) => f !== MANIFEST);

for (const [rel, expected] of Object.entries(manifest.files)) {
  if (!onDisk.includes(rel)) problems.push(`missing: ${rel}`);
  else if (sha256(join(SOURCE_DIR, rel)) !== expected)
    problems.push(`edited by hand: ${rel}`);
}
for (const rel of onDisk) {
  if (!(rel in manifest.files)) problems.push(`not from the import: ${rel}`);
}

if (problems.length > 0) {
  console.error(
    "packages/tokens/src/source/ does not match IMPORTED_FROM.json:",
  );
  for (const p of problems) console.error(`  ${p}`);
  console.error(
    "Never edit the import by hand: change the design system, then run pnpm sync:design-system.",
  );
  process.exit(1);
}
console.log(
  `Design system import intact: ${String(onDisk.length)} files, plugin ${manifest.pluginVersion}, artifact ${manifest.artifactVersion}.`,
);
