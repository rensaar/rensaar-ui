import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { expect, it } from "vitest";
import { PACKAGE_ROOT } from "../build/model.ts";

const REFERENCE = join(PACKAGE_ROOT, "..", "..", "design", "web-ds-v3.1");

/** Change this only when the owner supplies a new reference bundle. */
const V3_2 = "619deedd50c6c57c8c9056741cc22b4cf8c2a9d39e838b9f50f565c72e9117eb";

it("the approved design reference is exactly as it was supplied", () => {
  const files = readdirSync(REFERENCE, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && f.name !== ".DS_Store")
    .map((f) => join(f.parentPath, f.name))
    .map((path) => ({
      path,
      name: relative(REFERENCE, path).split(sep).join("/"),
    }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  const hash = createHash("sha256");
  for (const { path, name } of files)
    hash.update(`${name}\0`).update(readFileSync(path));
  expect(hash.digest("hex")).toBe(V3_2);
});
