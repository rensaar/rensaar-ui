// The Storybook pages, for the smoke test: copied into the fresh apps with the
// files they import, and opened there in a browser. A small stand-in for
// Storybook turns each story back into a component.
import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join, relative } from "node:path";
import { chromium } from "playwright";

const storybook = join(import.meta.dirname, "..");

/** "SettingsPage" and the rest, by file name. */
export const pages = readdirSync(join(storybook, "src", "pages"))
  .filter((f) => f.endsWith("Page.stories.tsx"))
  .map((f) => f.replace(".stories.tsx", ""))
  .sort();

/** What the pages need from npm besides the library. */
export const pageDependencies = {
  "lucide-react": (
    JSON.parse(readFileSync(join(storybook, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    }
  ).dependencies["lucide-react"],
  storybook: "file:./stand-in",
};

/** Every file the pages reach through relative imports, by path from `src`. */
function reached(): Map<string, string> {
  const src = join(storybook, "src");
  const found = new Map<string, string>();
  const visit = (path: string): void => {
    const name = relative(src, path);
    // .storybook/preview: the stand-in takes its place.
    if (found.has(name) || name.startsWith("..")) return;
    const text = readFileSync(path, "utf8");
    found.set(name, text);
    for (const [, to] of text.matchAll(/from "(\.[^"]+)"/g)) {
      const base = join(dirname(path), to ?? "");
      const file = [base, `${base}.tsx`, `${base}.ts`].find(
        (f) => /\.tsx?$/.test(f) && existsSync(f),
      );
      if (file) visit(file);
      else if (!base.startsWith(join(storybook, ".storybook")))
        throw new Error(`${name} imports ${String(to)}, which isn't there`);
    }
  };
  for (const page of pages) visit(join(src, "pages", `${page}.stories.tsx`));
  return found;
}

/** The pages and the stand-in, as files of a fresh app. */
export function pageFiles(): Record<string, string> {
  const copied = [...reached()].map(([name, text]) => [
    `storybook/src/${name}`,
    // Their types are checked in this repo, against the real Storybook.
    `// @ts-nocheck\n"use client";\n${text.replace(/^"use client";\n/, "")}`,
  ]);
  return {
    ...(Object.fromEntries(copied) as Record<string, string>),
    "storybook/.storybook/preview.tsx": `
// @ts-nocheck
// A story here is what its file says, merged: no controls, no play.
export default {
  meta: (meta) => ({ story: (story) => ({ ...meta, ...story }) }),
};
`,
    "stand-in/package.json": JSON.stringify({
      name: "storybook",
      version: "0.0.0",
      type: "module",
      exports: { "./test": "./test.js" },
    }),
    // Only play functions use these, and nothing plays here.
    "stand-in/test.js": `
export const expect = undefined;
export const fireEvent = undefined;
export const fn = () => () => undefined;
export const screen = undefined;
export const userEvent = undefined;
export const waitFor = undefined;
export const within = undefined;
`,
    "storybook/all-pages.tsx": `
// @ts-nocheck
"use client";
${pages.map((p) => `import * as ${p} from "./src/pages/${p}.stories";`).join("\n")}

const pages = { ${pages.join(", ")} };

/** The first story of a page: the one that shows it as designed. */
export function StoryPage({ name }: { name: string }) {
  const { Card, Default } = pages[name];
  const { render, component, args } = Card ?? Default;
  const Page = render ?? component;
  return (
    <div className="bg-default font-sans text-md text-default">
      <Page {...args} />
    </div>
  );
}
`,
  };
}

async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => {
        if (address && typeof address === "object") resolve(address.port);
        else reject(new Error("no free port"));
      });
    });
  });
}

/**
 * Serves a built app and opens every page. Each must draw its main heading, in
 * the theme's colour, without an error in the console: in Next.js that
 * includes server markup the browser disagrees with.
 */
export async function openPages(
  app: string,
  dir: string,
  serve: (port: string) => string[],
  path: (page: string) => string,
): Promise<void> {
  const port = String(await freePort());
  const server = spawn(process.execPath, serve(port), {
    cwd: dir,
    stdio: ["ignore", "ignore", "inherit"],
  });
  const browser = await chromium.launch();
  const problems: string[] = [];
  try {
    const base = `http://localhost:${port}`;
    for (let tries = 0; ; tries++) {
      const up = await fetch(base).then(
        (r) => r.ok,
        () => false,
      );
      if (up) break;
      if (tries === 100) throw new Error(`${app} didn't start on ${base}`);
      await new Promise((r) => setTimeout(r, 200));
    }
    for (const name of pages) {
      const page = await browser.newPage();
      page.on("pageerror", (e) => problems.push(`${name}: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(`${name}: ${m.text()}`);
      });
      await page.goto(`${base}${path(name)}`, { waitUntil: "load" });
      const heading = page.getByRole("heading").first();
      const drawn = await heading.waitFor({ timeout: 10_000 }).then(
        () => true,
        () => false,
      );
      if (!drawn) problems.push(`${name}: no heading on the page`);
      else {
        const [is, meant] = await heading.evaluate((h) => [
          getComputedStyle(h).fontFamily,
          getComputedStyle(document.documentElement)
            .getPropertyValue("--rw-font-sans")
            .trim(),
        ]);
        if (!meant || is.split(",")[0] !== meant.split(",")[0])
          problems.push(`${name}: its heading isn't in the theme's font`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.kill();
  }
  if (problems.length > 0)
    throw new Error(`${app}: the pages have problems\n${problems.join("\n")}`);
  console.log(`\n${app}: ${String(pages.length)} Storybook pages opened`);
}
