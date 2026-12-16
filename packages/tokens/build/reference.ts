// The pinned copy of the Rensaar Web Design System that everything is built
// from: design/web-ds/, and the fonts and marks in this package.
// design/web-ds.json names its version and holds its checksum (ADR 0010).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { isAbsolute, join, normalize, relative, sep } from "node:path";

export const PACKAGE_ROOT = join(import.meta.dirname, "..");
export const REPO_ROOT = join(PACKAGE_ROOT, "..", "..");
export const REFERENCE = join(REPO_ROOT, "design", "web-ds");
export const PIN = join(REPO_ROOT, "design", "web-ds.json");
export const FONTS = join(PACKAGE_ROOT, "src", "fonts");
export const MARKS = join(PACKAGE_ROOT, "src", "brand-mark");

export interface Pin {
  version: string;
  /** The artifact's revision, from the bundle's release.json. */
  artifactVersion: string;
  sha256: string;
}

/** release.json: written by the design system after each publish. */
export interface Release {
  version: string;
  artifactVersion: string;
  /** Each file's SHA-256, by its path in the bundle. */
  sha256: Record<string, string>;
}

export interface BundleToken {
  name: string;
  value: string | { light: string; dark: string };
  usage?: string;
  /** The ramp step a colour equals, per theme. */
  ref?: { light?: string; dark?: string };
}

export interface BundleStyle {
  name: string;
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
  letterSpacing?: string;
  usage?: string;
  sample?: string;
}

export interface BundleList {
  note?: string;
  tokens: BundleToken[];
}

/** The design system's own tokens.json. */
export interface Bundle {
  name: string;
  version: string;
  color: BundleList;
  type: {
    fonts: {
      family: string;
      file: string;
      weight: string;
      style: string;
      unicodeRange?: string;
    }[];
    families: Record<string, string>;
    groups: { name: string; family: string; styles: BundleStyle[] }[];
  };
  [family: string]: unknown;
}

export const readPin = (): Pin => JSON.parse(readFileSync(PIN, "utf8")) as Pin;

export const readBundle = (folder = REFERENCE): Bundle =>
  JSON.parse(readFileSync(join(folder, "tokens.json"), "utf8")) as Bundle;

export const readRelease = (folder = REFERENCE): Release =>
  JSON.parse(readFileSync(join(folder, "release.json"), "utf8")) as Release;

/**
 * What is wrong with a bundle's release.json: it must name the same version as
 * its tokens.json, and every file it lists must have the SHA-256 it gives.
 */
export function releaseProblems(folder: string): string[] {
  const release = readRelease(folder);
  const problems: string[] = [];
  const { version } = readBundle(folder);
  if (release.version !== version)
    problems.push(
      `release.json is version ${release.version}, tokens.json ${version}`,
    );
  if (!/^[\w-]+$/.test(release.artifactVersion))
    problems.push(`release.json has no artifactVersion`);
  const files = Object.entries(release.sha256);
  if (files.length === 0) problems.push("release.json lists no files");
  for (const [path, expected] of files) {
    const inside = normalize(path);
    if (isAbsolute(inside) || inside.startsWith(".."))
      problems.push(`${path} is outside the bundle`);
    else {
      const actual = createHash("sha256")
        .update(readFileSync(join(folder, inside)))
        .digest("hex");
      if (actual !== expected)
        problems.push(`${path} is not the file release.json describes`);
    }
  }
  return problems;
}

/** One checksum over the pinned files' names and bytes. */
export function checksum(): string {
  const hash = createHash("sha256");
  for (const folder of [REFERENCE, FONTS, MARKS]) {
    const names = readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && f.name !== ".DS_Store")
      .map((f) =>
        relative(folder, join(f.parentPath, f.name)).split(sep).join("/"),
      )
      .sort();
    for (const name of names)
      hash.update(`${name}\0`).update(readFileSync(join(folder, name)));
  }
  return hash.digest("hex");
}
