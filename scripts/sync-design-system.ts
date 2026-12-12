// pnpm sync:design-system
//
// Imports the Rensaar Design System from the installed rensaar-design-system
// Claude plugin into packages/tokens/src/source/ (ARCHITECTURE §5): tokens.json,
// the interface-weight WOFF2 fonts (§6.4), the four sun-mark SVGs, the
// reference photograph for the imagery docs and the plugin's SNAPSHOT.json, plus IMPORTED_FROM.json with a SHA-256 per file.
// The brand book, formats.md and bundle.css are deliberately not copied.
//
// The plugin is found from RENSAAR_DS_PATH (the skill's base directory, the
// folder holding assets/) or, failing that, from the usual install locations.
// Run it on a branch, then review the diff and add a changeset.
import {
  copyFileSync,
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import {
  type ImportManifest,
  listFiles,
  MANIFEST,
  SOURCE_DIR,
  sha256,
} from "./lib/design-system-source.ts";

/** The weights the interface uses (ARCHITECTURE §6.4); display weights stay out. */
const INTERFACE_FACES: { family: string; weight: string; style: string }[] = [
  { family: "Barlow Condensed", weight: "400", style: "normal" },
  { family: "Barlow Condensed", weight: "600", style: "normal" },
  { family: "Barlow", weight: "400", style: "normal" },
  { family: "Barlow", weight: "400", style: "italic" },
  { family: "Barlow", weight: "500", style: "normal" },
  { family: "Barlow", weight: "700", style: "normal" },
  { family: "Barlow Semi Condensed", weight: "400", style: "normal" },
  { family: "Barlow Semi Condensed", weight: "500", style: "normal" },
  { family: "Barlow Semi Condensed", weight: "600", style: "normal" },
  { family: "Hind", weight: "400", style: "normal" },
  { family: "Hind", weight: "600", style: "normal" },
  { family: "JetBrains Mono", weight: "400", style: "normal" },
  { family: "JetBrains Mono", weight: "400", style: "italic" },
  { family: "JetBrains Mono", weight: "600", style: "normal" },
];

/** The design system's reference photograph: the imagery docs show it duotoned. */
const PHOTOGRAPHS = ["reference-photo.jpg"];

const BRAND_MARKS = [
  "sun-mark-steel.svg",
  "sun-mark-steel-light.svg",
  "sun-mark-ink.svg",
  "sun-mark-paper.svg",
];

interface FontEntry {
  family: string;
  file: string;
  weight: string;
  style: string;
}

function pluginVersion(skillDir: string): string {
  const manifest = join(skillDir, "..", "..", ".claude-plugin", "plugin.json");
  const parsed = JSON.parse(readFileSync(manifest, "utf8")) as {
    version: string;
  };
  return parsed.version;
}

function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

function findSkillDir(): string {
  const fromEnv = process.env.RENSAAR_DS_PATH;
  if (fromEnv) {
    if (!existsSync(join(fromEnv, "assets", "tokens.json"))) {
      throw new Error(
        `RENSAAR_DS_PATH=${fromEnv} has no assets/tokens.json. Point it at the skill's base directory.`,
      );
    }
    return fromEnv;
  }
  const home = homedir();
  const patterns = [
    join(
      home,
      "Library/Application Support/Claude/local-agent-mode-sessions/*/*/rpm/plugin_*/skills/rensaar-design-system",
    ),
    join(home, ".claude/plugins/**/skills/rensaar-design-system"),
  ];
  const found = patterns
    .flatMap((p) => globSync(p))
    .filter((d) => existsSync(join(d, "assets", "tokens.json")));
  if (found.length === 0) {
    throw new Error(
      "The rensaar-design-system plugin is not installed. Install it, or set RENSAAR_DS_PATH to its skill directory.",
    );
  }
  // Several installs: take the newest plugin version.
  found.sort((a, b) => compareVersions(pluginVersion(b), pluginVersion(a)));
  const [newest] = found;
  if (newest === undefined) throw new Error("unreachable: no plugin found");
  return newest;
}

function main(): void {
  const skillDir = findSkillDir();
  const assets = join(skillDir, "assets");
  const version = pluginVersion(skillDir);
  const snapshot = JSON.parse(
    readFileSync(join(assets, "SNAPSHOT.json"), "utf8"),
  ) as { design_system: string; artifact_version: string };
  const tokens = JSON.parse(
    readFileSync(join(assets, "tokens.json"), "utf8"),
  ) as { type: { fonts: FontEntry[] } };

  const copies: [from: string, to: string][] = [
    [join(assets, "tokens.json"), "tokens.json"],
    [join(assets, "SNAPSHOT.json"), "SNAPSHOT.json"],
    ...BRAND_MARKS.map((f): [string, string] => [
      join(assets, "brand-mark", f),
      `brand-mark/${f}`,
    ]),
    ...PHOTOGRAPHS.map((f): [string, string] => [
      join(assets, "photography", f),
      `photography/${f}`,
    ]),
  ];
  for (const face of INTERFACE_FACES) {
    const entry = tokens.type.fonts.find(
      (f) =>
        f.family === face.family &&
        f.weight === face.weight &&
        f.style === face.style,
    );
    if (!entry) {
      throw new Error(
        `tokens.json has no font ${face.family} ${face.weight} ${face.style}`,
      );
    }
    const name = basename(entry.file);
    copies.push([join(assets, "fonts", "woff2", name), `fonts/${name}`]);
  }

  rmSync(SOURCE_DIR, { recursive: true, force: true });
  for (const [from, to] of copies) {
    const dest = join(SOURCE_DIR, to);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(from, dest);
  }
  writeFileSync(
    join(SOURCE_DIR, "README.md"),
    [
      "# Imported design system: generated, do not edit",
      "",
      "These files are a read-only import of the Rensaar Design System, copied",
      "from the `rensaar-design-system` Claude plugin by `pnpm sync:design-system`.",
      "CI fails if any of them differs from the hashes in `IMPORTED_FROM.json`.",
      "",
      "To change the brand, change the design system artifact, sync the plugin",
      "(`/rensaar-design-system:sync`), then run `pnpm sync:design-system` on a",
      "branch and add a changeset. See ARCHITECTURE §5.",
      "",
    ].join("\n"),
  );

  const files: Record<string, string> = {};
  for (const rel of listFiles(SOURCE_DIR)) {
    if (rel !== MANIFEST) files[rel] = sha256(join(SOURCE_DIR, rel));
  }
  const manifest: ImportManifest = {
    note: "Generated by pnpm sync:design-system. Do not edit anything in this folder.",
    designSystem: snapshot.design_system,
    pluginVersion: version,
    artifactVersion: snapshot.artifact_version,
    importedAt: new Date().toISOString().slice(0, 10),
    files,
  };
  writeFileSync(
    join(SOURCE_DIR, MANIFEST),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  console.log(
    `Imported ${snapshot.design_system}: plugin ${version}, artifact ${snapshot.artifact_version}, ${String(Object.keys(files).length)} files.`,
  );
}

main();
