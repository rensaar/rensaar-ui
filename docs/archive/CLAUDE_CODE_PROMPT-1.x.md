> **Superseded, kept as history:** the plan that built version 1. Version 2 follows [`V2-BUILD-BRIEF.md`](../V2-BUILD-BRIEF.md).

# Build prompt: Rensaar UI library and reference app

> **How to use this file.** Open a terminal in `~/codebase/rensaar-ui` and
> start Claude Code with the reference app folder added:
>
> ```
> cd ~/codebase/rensaar-ui
> claude --add-dir ../rensaar-ui-ref-impl-app
> ```
>
> Then paste everything below the line, or say:
> "Read `docs/CLAUDE_CODE_PROMPT.md` and follow it."

---

You are building **Rensaar UI**: the shared React component library that
every Rensaar web app will install from a private registry, plus a Next.js
reference app that consumes the published library. Treat this as long-lived
production infrastructure: robust, fully tested, well documented and easy for
other engineers to maintain.

## 0. Read these first

1. **`docs/ARCHITECTURE.md`** in this repo. It is the agreed architecture and
   your main spec: repo layout, package design, Tailwind v4 setup, token
   mapping, components, testing, publishing, docs, governance. Follow it.
   When this prompt and that document disagree, the document wins. If you
   find a real problem with it, stop and tell me rather than working around
   it.
2. **The Rensaar Design System.** This is Rensaar's approved brand design
   system for everything the company produces, including every UI app. The
   library implements it; it does not define the brand. Invoke the skill
   **`/rensaar-design-system:rensaar-design-system`** now. Then:
   - Tell me which source it used (live artifact or bundled copy) and the
     version.
   - Read the plugin's `references/brand-book.md`, `references/formats.md`
     (section "Web pages, app screens, HTML email") and `assets/tokens.json`
     in full. Use `assets/bundle.css` as the visual reference for each
     component.
   - Note the plugin's directory (the skill prints its base directory). The
     design system import script in Phase 2 reads from there.
   - If the plugin isn't installed, stop and tell me. Don't build from memory
     or from this prompt's summary.

**Precedence:** design system brand book > design system tokens >
`docs/ARCHITECTURE.md` > this prompt > your own judgement.

## 1. Non-negotiable rules

- **Nothing invented.** Every colour, font, size, space, radius, shadow and
  state comes from the design system's tokens. No new hues, no rounded
  corners (code blocks only), no other logo, no emoji. If the design system
  doesn't cover something, follow the extension process in ARCHITECTURE §8.4
  and tell me.
- **No hard-coding.** No hex, rgb, px or arbitrary Tailwind values
  (`-[...]`) in component code. Only theme utilities generated from the
  tokens. Build the lint guard early and keep it on.
- **Accessible and readable in both themes.** Text ≥ 4.5:1; control edges,
  focus rings and icons ≥ 3:1; light and dark; keyboard support and visible
  focus everywhere.
- **Responsive by design.** Mobile-first, only the design system's
  breakpoints (600 / 1024), container queries inside components, 44px touch
  targets.
- **Current versions, checked, not remembered.** Before adding a dependency,
  check the latest stable version (`npm view <pkg> version`) and its current
  docs. Use the latest stable Tailwind CSS v4, Storybook 10, Next.js, React
  19, TypeScript, Vitest, Radix UI and Changesets. If a tool's current setup
  differs from ARCHITECTURE.md, follow the tool's docs and note the
  difference in an ADR.
- **Git discipline.** Work on feature branches, one per phase; small,
  conventional commits; merge to `main` only after the phase's checks pass.
  **Don't push, create remotes, publish packages or create GitHub settings
  without asking me first.**
- **Secrets.** Never write tokens into files. Use `${NPM_TOKEN}` /
  `GITHUB_TOKEN` references only.

## 2. Decisions already made, and checks before Phase 1

Already decided: the GitHub owner is the `rensaar` organisation. The library
repo is `rensaar/rensaar-ui`, the reference app repo is
`rensaar/rensaar-ui-ref-impl-app`, and the npm scope is `@rensaar`.

Also decided (ARCHITECTURE §15): visual regression is deferred until the end
of Phase 4, and code uses the design system's JetBrains Mono. Confirm the
design system skill reports plugin version 1.1.0 or later (it adds JetBrains
Mono); if it's older, stop and tell me.

Check the toolchain (`node -v`, `pnpm -v`, `gh --version`, `git
config user.name`) and tell me if anything is missing or too old.

## 3. Phases

Finish each phase, run its checks, then give me a short report (what was
built, what passed, anything I need to decide) **and wait for my go-ahead**
before starting the next one.

### Phase 1: Monorepo scaffold

- Turborepo + pnpm workspaces exactly as ARCHITECTURE §3, with
  `packages/tokens`, `packages/ui`, `apps/storybook`, `scripts/`, `docs/`.
- Shared `tsconfig.base.json` (strict), ESLint flat config, Prettier,
  EditorConfig, `.nvmrc`, `engines`, `.gitignore`, `.npmrc` with the scope
  line, lint-staged + a pre-commit hook.
- **`CLAUDE.md`** at the root: the standing rules from §0 and §1 of this
  prompt in short form, how to consult the design system skill, the commands
  (`pnpm dev`, `test`, `lint`, `build`, `sync:design-system`, `changeset`),
  and the definition of done (ARCHITECTURE §14).
- `README.md` skeleton, `CONTRIBUTING.md`, `docs/adr/0001-architecture.md`
  linking to ARCHITECTURE.md.
- CI workflow (`.github/workflows/ci.yml`): install, lint, typecheck, test,
  build on PRs and `main`.
- Checks: `pnpm install`, `pnpm lint`, `pnpm build` all pass on the empty
  packages.

### Phase 2: Design system import, tokens and Tailwind theme

- `scripts/sync-design-system.ts` (`pnpm sync:design-system`): copy
  `tokens.json`, the interface-weight WOFF2 fonts (ARCHITECTURE §6.4), the
  four sun-mark SVGs and `SNAPSHOT.json` from the installed plugin
  (`RENSAAR_DS_PATH`, defaulting to the path you noted in §0) into
  `packages/tokens/src/source/`, and write `IMPORTED_FROM.json` with the
  plugin version, artifact version, date and a SHA-256 for each file. Don't
  copy the brand book, `formats.md` or `bundle.css`.
- Run it once and commit the import on its own.
- A CI check that recomputes the hashes and fails if `source/` was edited by
  hand.
- Tokens build: generate `tokens.css` (`--rs-` prefixed variables for light
  and dark, plus `@font-face`), `index.ts` (typed constants) and
  `packages/ui/theme.css` (the Tailwind v4 `@theme inline` block with the
  defaults removed and the mapping in ARCHITECTURE §6.2, spacing per §6.3,
  breakpoints, text styles with line height, tracking and weight, shadows,
  `rounded-code`, a `dark` custom variant on `[data-theme="dark"]`, base
  styles for focus, selection and disabled).
- `scripts/check-contrast.ts`: a port of the plugin's
  `scripts/check_contrast.py`. Check every text pair and every edge, ring
  and icon pair the components use, in both themes; wire it into CI.
- Lint guards from ARCHITECTURE §6.6 (arbitrary values, literals,
  off-scale spacing), with a deliberately bad fixture proving they fail.
- Checks: generated files match `tokens.json` values (a snapshot test),
  contrast passes, guards catch the bad fixture, and a scratch component
  using `bg-blue-500` or `rounded-xl` fails to produce those classes.

### Phase 3: Storybook and foundations

- Storybook 10 in `apps/storybook` with the React + Vite framework, loading
  `theme.css` and the fonts exactly as a consuming app would.
- Toolbar: light/dark (sets `data-theme` on `<html>`), viewports 360 / 768 /
  1280.
- Addons: docs, a11y (set to fail on violations), and the Vitest addon so
  stories run as browser tests in CI.
- Foundations pages in MDX, generated from `tokens.json` where possible:
  colour (both themes, with contrast ratios), type, spacing, grid and
  viewports, shape and blueprint, sun mark, icons, imagery, interaction
  states. Quote the brand book's rules; link to the design system artifact as
  the source.
- Introduction page: what the library is, the design system's authority,
  install and Tailwind setup (ARCHITECTURE §6.5 and §11.2), the browser
  support matrix.
- Checks: `pnpm storybook` runs; `pnpm build-storybook` succeeds; story tests
  pass in CI.

### Phase 4: Components

Build in waves; each component meets the definition of done (ARCHITECTURE
§14) before the next starts. Match each one to its class in the design
system's `bundle.css`, in both themes, before calling it done.

1. **Primitives:** `cn()`, `Blueprint`, `Icon`, `Heading`, `Text`,
   `Container`, `Grid`/`GridCell`, `BrandMark`/`Logo`, `ThemeProvider` +
   `useTheme` (with the no-flash helper).
2. **Actions and labels:** `Button` (primary, secondary, ghost, icon, block;
   `asChild`), `Tag`.
3. **Forms:** `Field`, `Label`, `Input`, `Textarea`, `RadioGroup`,
   `SegmentedControl`, with errors, help text and disabled states.
4. **Content and data:** `Card` family, elevation, `Table`/`TableWrap`/
   `NumCell`, `Amount` (Indian grouping, ₹ in Hind), `Duotone`/`Figure`.
5. **Navigation and overlays:** `Nav` family (mobile scroll row), `Dialog`
   (bottom sheet with stacked actions on mobile).

For every component: stories for each variant × theme × viewport plus edge
states; `play`-function interaction tests; unit tests for logic; axe clean;
autodocs + usage + dos and don'ts; exported from the root and its own
subpath; a changeset.

After the waves, propose adding Chromatic (ARCHITECTURE §9, §15) so the
first baseline is the approved catalogue, and ask me which **extensions** (ARCHITECTURE §8.4) to build
first. Don't start any without my answer.

### Phase 5: Packaging and publishing

- Package shape per ARCHITECTURE §10: ESM-only, unbundled per file,
  declarations, an `exports` map, `sideEffects`, peer dependencies.
- Tests: `publint`, `@arethetypeswrong/cli`, the `"use client"` directive
  test, and a pack-and-install smoke test (pack the tarballs, install them in
  a temp Next.js and a temp Vite app, build both).
- Changesets configured for both packages; versions start at `1.0.0`
  (major = design system V1).
- `.github/workflows/release.yml`: `changesets/action` publishing to GitHub
  Packages with `GITHUB_TOKEN` (`packages: write`, `contents: write`).
- `.github/workflows/storybook.yml`: build Storybook. Deploy to Vercel with
  deployment protection, but **ask me before linking a Vercel project**.
- Then stop and give me the exact steps to create the GitHub repo in the `rensaar` org, add
  the remote, push, and do the first release. Don't do them yourself unless I
  say so.

### Phase 6: Reference app (`../rensaar-ui-ref-impl-app`)

Only once a version is published to GitHub Packages.

- New Next.js app (latest stable, App Router, TypeScript, Tailwind v4),
  installing `@rensaar/ui` **from GitHub Packages**. No workspace links, no
  `file:` paths. Follow the library README's setup word for word; if a step
  is wrong or missing, fix the library README and tell me.
- Pages: app shell with `Nav` and `BrandMark`; dashboard with figures and
  `Amount`; a form using every field; a data table; a dialog flow;
  settings with the theme switch. All correct at 360 / 768 / 1280.
- Theme set before first paint (no flash).
- Playwright smoke tests + axe on each page; CI that installs with an
  `NPM_TOKEN` secret (set up as for cross-org apps in ARCHITECTURE §11.2, so
  this app proves the path SolarLayout apps will use); `renovate.json` to keep the library current;
  `README.md` explaining that this app is the reference implementation and
  the release smoke test.
- Ask me before creating its GitHub repo or Vercel project.

## 4. When you're unsure

- If the design system is silent or ambiguous, ask me. Don't guess a
  brand decision.
- If a tool's current behaviour contradicts ARCHITECTURE.md, follow the
  tool, write an ADR, and tell me in the phase report.
- If a check fails and you can't fix it cleanly, stop and report. Never
  disable a test, a lint rule or an a11y rule to make CI green.
