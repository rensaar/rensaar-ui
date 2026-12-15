// Pack-and-install smoke test (ARCHITECTURE §10, build prompt Phase 5).
//
// Packs @rensaar/tokens and @rensaar/ui exactly as they would be published,
// installs the tarballs into a fresh Next.js app and a fresh Vite app outside
// this repo, sets each up as the README's "Install" and "Set up Tailwind"
// sections say, and builds both. Then checks that each build's CSS carries the
// theme, a utility that only the library's own files use (so Tailwind scanned
// node_modules/@rensaar/ui/dist), and the self-hosted fonts. Last, it serves
// each app and opens every Storybook page in it (apps/storybook/scripts/smoke-pages.ts).
//
// Run after `pnpm build`. Needs the network: it installs Next.js, Vite and
// Tailwind from npm. On failure the apps are kept and their folder printed.
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import {
  openPages,
  pageDependencies,
  pageFiles,
  pages,
} from "../apps/storybook/scripts/smoke-pages.ts";

const repo = join(import.meta.dirname, "..");
const work = mkdtempSync(join(tmpdir(), "rensaar-ui-smoke-"));

/** Versions the apps install from npm; the library comes from the tarballs. */
const REACT = "^19.3.0";
const TAILWIND = "^4.3.0";
const TYPES = {
  "@types/react": "^19.3.0",
  "@types/react-dom": "^19.3.0",
  // Next.js runs TypeScript's JavaScript API, which TypeScript 7 drops.
  typescript: "~6.0.3",
};

function run(cmd: string, args: string[], cwd: string): void {
  console.log(`\n$ ${cmd} ${args.join(" ")}   (in ${cwd})`);
  execFileSync(cmd, args, { cwd, stdio: "inherit" });
}

function write(dir: string, files: Record<string, string>): void {
  for (const [name, text] of Object.entries(files)) {
    const path = join(dir, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text.replace(/^\n/, ""));
  }
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name));
}

/** Pack a workspace package as pnpm would publish it; return the tarball. */
function pack(name: string): string {
  const out = join(work, "tarballs");
  mkdirSync(out, { recursive: true });
  const before = new Set(readdirSync(out));
  run("pnpm", ["--filter", name, "pack", "--pack-destination", out], repo);
  const added = readdirSync(out).filter((f) => !before.has(f));
  if (added.length !== 1 || added[0] === undefined)
    throw new Error(
      `expected one tarball for ${name}, got ${added.join(", ")}`,
    );
  return join(out, added[0]);
}

/**
 * The app's own pnpm settings: the library's dependency on @rensaar/tokens
 * resolves to the packed tarball, not to GitHub Packages.
 */
function workspaceYaml(tokens: string): string {
  return `overrides:\n  "@rensaar/tokens": "file:${tokens}"\n`;
}

const page = `
import {
  Amount,
  Button,
  Card,
  CardBody,
  CardTitle,
  Heading,
  Text,
} from "@rensaar/ui";
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@rensaar/ui/dialog";

import { Hero } from "@rensaar/ui/marketing";

export function Showcase() {
  return (
    <main className="p-6">
      <Hero title="Smoke test" lead="Installed from the packed tarballs." />
      <Heading level={2}>Components</Heading>
      <Text>From the package root.</Text>
      <Card>
        <CardTitle>Total</CardTitle>
        <CardBody>
          <Amount value={482500} />
        </CardBody>
      </Card>
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>From the dialog subpath.</DialogDescription>
          </DialogHeader>
          <DialogActions>
            <DialogClose asChild>
              <Button variant="secondary">Close</Button>
            </DialogClose>
          </DialogActions>
        </DialogContent>
      </Dialog>
    </main>
  );
}
`;

function nextApp(dir: string, ui: string, tokens: string): void {
  write(dir, {
    "package.json": JSON.stringify(
      {
        name: "smoke-next",
        private: true,
        type: "module",
        scripts: { build: "next build" },
        dependencies: {
          "@rensaar/tokens": `file:${tokens}`,
          "@rensaar/ui": `file:${ui}`,
          next: "^16.5.0",
          ...pageDependencies,
          react: REACT,
          "react-dom": REACT,
        },
        devDependencies: {
          "@tailwindcss/turbopack": TAILWIND,
          "@types/node": "^26.0.0",
          tailwindcss: TAILWIND,
          ...TYPES,
        },
      },
      null,
      2,
    ),
    "pnpm-workspace.yaml": workspaceYaml(tokens),
    // Tailwind through Turbopack's loader, as the README's Next.js step says.
    "next.config.ts": `
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
`,
    "app/globals.css": `
@import "tailwindcss";
@import "@rensaar/ui/theme.css";
@source "../node_modules/@rensaar/ui/dist"; /* Tailwind v4 does not scan node_modules */
`,
    "app/layout.tsx": `
import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "@rensaar/ui";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
`,
    // A server component: it may import the library only if "use client"
    // survived in the modules that need it.
    "app/showcase.tsx": page,
    "app/page.tsx": `
import { Showcase } from "./showcase";

export default function Page() {
  return <Showcase />;
}
`,
    "app/pages/[name]/page.tsx": `
import { StoryPage } from "../../../storybook/all-pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return ${JSON.stringify(pages.map((name) => ({ name })))};
}

export default async function Page({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  return <StoryPage name={(await params).name} />;
}
`,
    ...pageFiles(),
  });
}

function viteApp(dir: string, ui: string, tokens: string): void {
  write(dir, {
    "package.json": JSON.stringify(
      {
        name: "smoke-vite",
        private: true,
        type: "module",
        scripts: { build: "tsc --noEmit && vite build" },
        dependencies: {
          "@rensaar/tokens": `file:${tokens}`,
          "@rensaar/ui": `file:${ui}`,
          ...pageDependencies,
          react: REACT,
          "react-dom": REACT,
        },
        devDependencies: {
          "@tailwindcss/vite": TAILWIND,
          "@vitejs/plugin-react": "^6.0.0",
          tailwindcss: TAILWIND,
          vite: "^8.0.0",
          ...TYPES,
        },
      },
      null,
      2,
    ),
    "pnpm-workspace.yaml": workspaceYaml(tokens),
    "tsconfig.json": JSON.stringify(
      {
        compilerOptions: {
          target: "es2023",
          module: "esnext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: false,
          types: ["vite/client"],
        },
        include: ["src"],
      },
      null,
      2,
    ),
    "vite.config.ts": `
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
`,
    "index.html": `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Smoke test</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    "src/index.css": `
@import "tailwindcss";
@import "@rensaar/ui/theme.css";
@source "../node_modules/@rensaar/ui/dist"; /* Tailwind v4 does not scan node_modules */
`,
    "src/showcase.tsx": page,
    "src/main.tsx": `
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@rensaar/ui";
import { StoryPage } from "../storybook/all-pages";
import { Showcase } from "./showcase";
import "./index.css";

const name = new URLSearchParams(location.search).get("page");

const root = document.getElementById("root");
if (!root) throw new Error("no #root");
createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      {name ? <StoryPage name={name} /> : <Showcase />}
    </ThemeProvider>
  </StrictMode>,
);
`,
    ...pageFiles(),
  });
}

/** What every build must contain. */
function checkBuild(app: string, outDir: string): void {
  const files = filesUnder(outDir);
  const css = files
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
  const checks: [string, boolean][] = [
    [
      "the token variables (--rw-color-brand)",
      css.includes("--rw-color-brand:"),
    ],
    ["the dark theme ([data-theme=dark])", css.includes("[data-theme=dark]")],
    // Only the library's floating panels use this class, so it proves Tailwind scanned
    // node_modules/@rensaar/ui/dist through the @source line.
    [
      "a utility from the library's own files (.bg-surface-overlay)",
      css.includes(".bg-surface-overlay"),
    ],
    [
      "no Tailwind default colours (.bg-blue-500)",
      !css.includes(".bg-blue-500"),
    ],
    ["self-hosted fonts (@font-face)", css.includes("@font-face")],
    ["font files in the output", files.some((f) => f.endsWith(".woff2"))],
  ];
  const failed = checks.filter(([, ok]) => !ok).map(([what]) => what);
  if (failed.length > 0)
    throw new Error(`${app}: build is missing ${failed.join("; ")}`);
  console.log(`\n${app}: ${String(checks.length)} output checks passed`);
}

let ok = false;
try {
  const tokens = pack("@rensaar/tokens");
  const ui = pack("@rensaar/ui");

  const next = join(work, "next");
  nextApp(next, ui, tokens);
  run("pnpm", ["install"], next);
  run("pnpm", ["build"], next);
  checkBuild("Next.js", join(next, ".next", "static"));
  await openPages(
    "Next.js",
    next,
    (port) => ["node_modules/next/dist/bin/next", "start", "-p", port],
    (page) => `/pages/${page}`,
  );

  const vite = join(work, "vite");
  viteApp(vite, ui, tokens);
  run("pnpm", ["install"], vite);
  run("pnpm", ["build"], vite);
  checkBuild("Vite", join(vite, "dist"));
  await openPages(
    "Vite",
    vite,
    (port) => ["node_modules/vite/bin/vite.js", "preview", "--port", port],
    (page) => `/?page=${page}`,
  );

  ok = true;
  console.log(
    "\nSmoke test passed: both apps built from the packed tarballs, and show every page.",
  );
} finally {
  if (ok) rmSync(work, { recursive: true, force: true });
  else console.error(`\nSmoke test failed. The apps are in ${work}`);
}
