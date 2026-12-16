# Rensaar UI

The shared React component library for every Rensaar web app. It is the
home of the **Rensaar Web Design System**: the values, the rules and the
components.

| Package                  | What it is                                                       |
| ------------------------ | ---------------------------------------------------------------- |
| `@rensaar/tokens`        | The design values: CSS variables, typed constants, fonts         |
| `@rensaar/ui`            | React 19 components and the Tailwind CSS v4 theme                |
| `@rensaar/eslint-config` | A lint rule that keeps handwritten colours and sizes out of apps |

Version 2 is the first on the Web Design System. Apps on version 1 follow
[`docs/MIGRATING-2.0.md`](docs/MIGRATING-2.0.md).

| Document                                             | For                                                             |
| ---------------------------------------------------- | --------------------------------------------------------------- |
| [`docs/PACKAGE-ACCESS.md`](docs/PACKAGE-ACCESS.md)   | Setting up a machine to install the packages (once per machine) |
| [`design/web-ds/README.md`](design/web-ds/README.md) | The brand book: the design rules                                |
| [`docs/TOKENS.md`](docs/TOKENS.md)                   | Where values come from, and bringing in a new design version    |
| [`docs/RELEASING.md`](docs/RELEASING.md)             | Releasing a new version, step by step                           |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)       | How the library is built and why                                |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)                 | Adding or changing a component                                  |

## Install

The packages are private, on GitHub Packages under the `@rensaar` scope.
The reference app
[`rensaar-ui-ref-impl-app`](https://github.com/rensaar/rensaar-ui-ref-impl-app)
follows this section word for word.

1. **A token that can read the packages.** Once per machine, follow
   [`docs/PACKAGE-ACCESS.md`](docs/PACKAGE-ACCESS.md): a GitHub classic
   personal access token with only `read:packages`, kept in the macOS
   Keychain and exposed as `NPM_TOKEN`, and one line in your user
   `~/.npmrc`, never in a repo:

   ```
   //npm.pkg.github.com/:_authToken=${NPM_TOKEN}
   ```

   In CI, set `NPM_TOKEN` as a secret and write the same line to the
   runner's `~/.npmrc` before installing (step 2). Apps outside the
   `rensaar` organisation use the shared machine account's token
   (ARCHITECTURE §11.2).

2. **Tell the package manager where `@rensaar` lives.** In the app's
   `.npmrc` (commit this file; it holds no token):

   ```
   @rensaar:registry=https://npm.pkg.github.com
   ```

   Only the registry goes here. The `_authToken` line stays in the user
   `~/.npmrc` from step 1: pnpm ignores `${NPM_TOKEN}` in a project's
   `.npmrc` (a cloned repo could otherwise send your token to a registry it
   controls), so installs get 401 if the line is only here.

   In GitHub Actions, add this step before `pnpm install`, with `NPM_TOKEN`
   from a secret in the job's `env` (the file holds the variable's name):

   ```yaml
   - name: Registry token for @rensaar
     run: echo '//npm.pkg.github.com/:_authToken=${NPM_TOKEN}' >> ~/.npmrc
   ```

   With Bun, in `bunfig.toml` instead:

   ```toml
   [install.scopes]
   "rensaar" = { url = "https://npm.pkg.github.com", token = "$NPM_TOKEN" }
   ```

3. **Install** the library, its tokens, and its peers if the app doesn't
   have them yet (React 19, Tailwind CSS 4.1 or later):

   ```sh
   pnpm add @rensaar/ui @rensaar/tokens lucide-react
   pnpm add react react-dom
   pnpm add -D tailwindcss @tailwindcss/turbopack   # Next.js; Vite: @tailwindcss/vite
   pnpm add -D @rensaar/eslint-config
   ```

   `lucide-react` is for the icons the app passes to components
   (`<SidebarLink icon={FileText}>`, `<EmptyState icon={Inbox}>`, `<Icon>`):
   the library has its own copy, but a package manager that doesn't hoist
   (pnpm) won't let the app import it.

4. **Import** from the package root or, to load less, from a component's own
   subpath:

   ```tsx
   import { Button, Heading } from "@rensaar/ui";
   import { Dialog, DialogContent } from "@rensaar/ui/dialog";
   ```

   Components that need the browser carry `"use client"` themselves, so a
   Next.js server component can import any of them.

## Set up Tailwind

Add Tailwind's build plugin. Next.js 16.5 or later, as a Turbopack loader in
`next.config.ts`:

```ts
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};
```

An app that builds with webpack instead uses PostCSS: `@tailwindcss/postcss`
and `export default { plugins: { "@tailwindcss/postcss": {} } };` in
`postcss.config.mjs`.

Vite, in `vite.config.ts`: add `tailwindcss()` from `@tailwindcss/vite` to
`plugins`.

Then, in the app's global stylesheet:

```css
@import "tailwindcss";
@import "@rensaar/ui/theme.css";
@source "../node_modules/@rensaar/ui/dist"; /* Tailwind v4 does not scan node_modules */
```

The theme replaces Tailwind's defaults with the design system's own values:
`bg-default`, `bg-subtle`, `text-muted`, `border-control`, `text-heading-1`,
`h-control-md`, `rounded-md`, `shadow-lg`, and the `tablet:` (600px),
`desktop:` (1024px) and `wide:` (1280px) breakpoints. Tailwind's own, such as
`bg-blue-500` or `md:`, produce nothing. The fonts are self-hosted and load
with the theme. Storybook's Foundations pages list every utility.

Add the lint rule, so a colour or size written by hand is reported with the
token to use instead:

```js
// eslint.config.js
import { app } from "@rensaar/eslint-config";

export default [/* your config, */ app()];
```

For values CSS cannot reach (charts, canvas, email), import the typed
constants: `import { color } from "@rensaar/tokens"`.

## Theming

Light and dark themes switch with `data-theme` on `<html>`. Set it before
the first paint, so a dark-mode visitor never sees a flash of light. In
Next.js, in the root layout:

```tsx
import { ThemeProvider, ThemeScript } from "@rensaar/ui";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
```

`ThemeScript` sets the theme from the visitor's choice, or their system
setting, before React loads. `ThemeProvider` keeps it in sync and gives
components `useTheme()` for a theme switch. In an app without server
rendering (Vite), wrap the root in `ThemeProvider`; `ThemeScript` is not
needed. Both take the same `storageKey` if you change it.

## Browser support

Tailwind CSS v4 targets modern browsers, so this library does too: Safari
16.4+, Chrome 111+, Firefox 128+.

## Develop

```sh
pnpm install
pnpm build
pnpm lint
pnpm test             # unit tests, and stories in both themes in Chromium (docs/TESTING.md)
pnpm storybook        # the workshop and docs on http://localhost:6006
pnpm build-storybook  # static site in apps/storybook/storybook-static
```

The published Storybook, for the team: <https://storybook.rensaar.com>
(Vercel sign-in; see [Deployment](#deployment)).

The first time, install the test browser:
`pnpm --filter @rensaar/storybook exec playwright install chromium`.

Before a release, check the packages as they would be published:

```sh
pnpm check:package    # publint, attw and "use client" in the built files
pnpm test:smoke       # pack, install into fresh Next.js and Vite apps, build both
```

## Release

Every change to a package adds a changeset (`pnpm changeset`; see
[`.changeset/README.md`](.changeset/README.md)). On `main`, the release
workflow opens a "Version packages" pull request; merging it publishes the
new versions to GitHub Packages and creates the GitHub releases. The whole
process, step by step: [`docs/RELEASING.md`](docs/RELEASING.md).

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before adding a component.

## Deployment

Storybook is published at <https://storybook.rensaar.com>, hosted on
**Vercel** in the SolarLayout team, behind Vercel's deployment protection:
only signed-in members of the team can open it.
`apps/storybook/vercel.json` sets `git.deploymentEnabled: false`, so pushing
does **not** deploy. Deployment is always the **Deploy** workflow
(`.github/workflows/deployment.yml`), run by hand from the Actions tab on
`main`, choosing `Production`, the only environment
([ADR 0022](docs/adr/0022-deploy-storybook-by-hand.md)). After deploying, it
checks that the new deployment, `storybook.rensaar.com` and
`rensaar-ui-storybook.vercel.app` all send a visitor who isn't signed in to
Vercel's sign-in.

### What the deployment needs

Configure these once, before the first run.

**Environment**: Settings ▸ Environments. Create `Production`, and under
**Deployment branches and tags** allow `main` only. The workflow's dropdown
lists the repository's environments. Add reviewers if a deploy should need
approval.

**Secret**, in the `Production` environment (Settings ▸ Environments ▸
Production ▸ Environment secrets), not the repository, so only a run from
`main` can read it:

| Secret         | Where to get it                                                                 |
| -------------- | ------------------------------------------------------------------------------- |
| `VERCEL_TOKEN` | Vercel ▸ Account Settings ▸ Tokens. Scope it to the team that owns the project. |

**Variables**: Settings ▸ Secrets and variables ▸ Actions ▸ Variables:

| Variable            | Where to get it                                        |
| ------------------- | ------------------------------------------------------ |
| `VERCEL_ORG_ID`     | Vercel ▸ Team Settings ▸ General ▸ Team ID             |
| `VERCEL_PROJECT_ID` | Vercel ▸ the project ▸ Settings ▸ General ▸ Project ID |

**On the Vercel project itself:**

- **Imported from GitHub** (`rensaar/rensaar-ui`), with **Root Directory**
  `apps/storybook`.
- **Framework preset, build, install and output settings:** leave as they
  are. `vercel.json` sets them, and the workflow's `vercel build` reads it.
- **Deployment Protection:** Vercel Authentication, **All Deployments**.
  Standard Protection leaves the production addresses open to anyone.
- **Domains:** `storybook.rensaar.com`, as well as Vercel's
  `rensaar-ui-storybook.vercel.app`. If either changes, change the workflow's
  `STORYBOOK_URL` or `VERCEL_URL` too.
- **Environment variables:** none.
