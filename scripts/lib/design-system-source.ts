// Shared by sync-design-system.ts and check-design-system-source.ts: where
// the imported design system lives, and how its files are hashed.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

export const REPO_ROOT = join(import.meta.dirname, "..", "..");
export const SOURCE_DIR = join(
  REPO_ROOT,
  "packages",
  "tokens",
  "src",
  "source",
);
export const MANIFEST = "IMPORTED_FROM.json";

export interface ImportManifest {
  note: string;
  designSystem: string;
  pluginVersion: string;
  artifactVersion: string;
  importedAt: string;
  files: Record<string, string>;
}

export function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

/** Every file under `dir`, as forward-slash paths relative to it, sorted. */
export function listFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string): void => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else out.push(relative(dir, full).split(sep).join("/"));
    }
  };
  walk(dir);
  return out.sort();
}
