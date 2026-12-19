# Rensaar UI: architecture and guidelines

The shared React component library for every Rensaar web app, and the
reference Next.js app that consumes it.

|                    |                                                       |
| ------------------ | ----------------------------------------------------- |
| Library repo       | `rensaar-ui` (this repo)                              |
| Reference app repo | `rensaar-ui-ref-impl-app` (sibling folder)            |
| Package registry   | GitHub Packages (private, npm protocol)               |
| Design             | The **Rensaar Web Design System**, from a pinned copy |
| Version            | 2                                                     |

---

## 1. The Web Design System is the source of truth

The **Rensaar Web Design System** covers the apps (SolarLayout, BESS,
SubstationLayout) and the marketing site. It is kept outside this repo, as an
artifact owned by Arun Patra, at <https://claude.ai/artifact/ApMiN8r1YYvGEfjHJNvBpE>. This repo builds
from a pinned copy of it and never defines it (ADR 0010):

| What                                          | Where                                        |
| --------------------------------------------- | -------------------------------------------- |
| Every value: colours, sizes, shadows, timings | `design/web-ds/tokens.json`                  |
| The rules: what each is for, what not to do   | [the brand book](../design/web-ds/README.md) |
| What each component should look like          | `design/web-ds/components/<Name>/`           |

**When they disagree:** brand book, then tokens, then the component's card,
then this document, then the code. No value here differs from the design system.

**Nothing invented.** If the design system has no answer, stop and ask for a
design change, as §8.4 describes.

Decks, documents, letterheads and other printed work use a separate design
system that this library has nothing to do with.

### 1.1 The rules the library enforces

A summary; the brand book is the full text.

- **Colour.** Neutral surfaces and one blue accent (`color-brand`), used for
  the primary button, selection, links and the first chart series. Status
  colours always come with a word or an icon.
- **Themes.** Light first; dark through `data-theme="dark"` on `<html>`. In
  dark, raised surfaces are lighter than what is under them.
- **Contrast.** Text at least 4.5:1. Focus rings, icons, chart series and the
  edges of checkboxes, radios, switches and scrollbar thumbs at least 3:1, on
  every ground, in both themes. Two exceptions are approved. Text fields, selects and textareas rest on a softer
  edge and reach 3:1 on hover and focus, always with a visible label
  ([ADR 0015](adr/0015-soft-edges-for-text-fields.md)). The brand fill on raised
  and overlay surfaces in dark measures 2.7 to 2.9:1
  ([ADR 0016](adr/0016-accepted-accessibility-exceptions.md)).
- **Type.** Inter for everything, JetBrains Mono for code and IDs, Hind for
  Devanagari. Sentence case. Amounts use Indian grouping: `₹ 4,82,500`.
- **Shape and depth.** Rounded corners and layered blue-tinted shadows, all
  from tokens. Things you press are raised; things you tick, and tracks, are
  recessed; text fields sit on a faint lift.
- **Icons.** Lucide, stroke 1.75, in the text colour. No emoji.
- **Touch.** Controls grow to 44px on touch screens, and field text to 16px.
  With a mouse, every target is at least 24px.
- **Motion.** Short, opacity and transform only; with reduced motion,
  movement becomes a fade.

## 2. Decisions at a glance

| Area                        | Decision                                                                      | Why                                                                          |
| --------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Distribution                | Private npm packages under one scope, on GitHub Packages                      | Every app installs a versioned dependency; access follows GitHub permissions |
| Repo layout                 | Library monorepo (Turborepo + pnpm workspaces); reference app in its own repo | The app consumes the _published_ package exactly as real apps will           |
| Package manager (library)   | pnpm                                                                          | Mature workspaces, Changesets support, strict dependency resolution          |
| Package manager (apps)      | Any: npm, pnpm or Bun                                                         | The registry speaks the npm protocol; only the scope config differs          |
| Framework target            | React 19; Next.js App Router first, but no `next/*` imports in the library    | Works in Next.js and in Vite, Remix and other React setups                   |
| Styling                     | Tailwind CSS v4 (latest stable), CSS-first `@theme`, default theme removed    | Semantic tokens only; the build enforces the design rules                    |
| Tokens                      | Generated from the pinned design system, in the W3C format (ADR 0011)         | A value is written once                                                      |
| Behaviour and accessibility | Radix UI primitives                                                           | Tested focus, keyboard and ARIA behaviour; no styling of its own             |
| Variants                    | `class-variance-authority` + `tailwind-merge`                                 | Typed variants; safe class overrides                                         |
| Icons                       | `lucide-react`, stroke 1.75 from a token                                      | Brand rule                                                                   |
| Workshop and docs           | Storybook 11 (latest stable; ADR 0004), MDX docs, CSF factories               | Industry standard; tests, a11y and docs in one place                         |
| Tests                       | Vitest, Testing Library, Storybook Vitest addon, axe                          | Unit, interaction and accessibility tests in CI                              |
| Visual checks               | Each component beside its design card, looked at by a person (ADR 0014)       | The card is the approved look                                                |
| Build                       | ESM-only, per-component entry points, TypeScript declarations                 | Tree-shaking; modern bundlers                                                |
| Versioning                  | Changesets; major version = Web Design System version (ADR 0012)              | Changelogs and semver handled from PRs                                       |
| Docs hosting                | Storybook static build on Vercel with deployment protection                   | Private to the team                                                          |

---

## 3. Repositories

```
codebase/
├─ rensaar-ui/                         library monorepo (this repo)
│  ├─ packages/
│  │  ├─ tokens/        @rensaar/tokens         the design values, fonts, sun mark
│  │  ├─ ui/            @rensaar/ui             React components, theme.css
│  │  └─ eslint-config/ @rensaar/eslint-config  the lint rule, for this repo and the apps
│  ├─ apps/
│  │  └─ storybook/                        workshop, tests and documentation site
│  ├─ design/web-ds/                       the pinned design system, never edited
│  ├─ scripts/                             design import, contrast check, install smoke test
│  ├─ docs/                                this document, ADRs, guides
│  ├─ .changeset/
│  ├─ .github/workflows/                   ci.yml, docs.yml, release.yml, storybook.yml
│  ├─ CLAUDE.md                            standing rules for Claude Code sessions
│  └─ turbo.json, pnpm-workspace.yaml, tsconfig.base.json, ...
└─ rensaar-ui-ref-impl-app/            Next.js reference app (separate repo)
```

The npm scope is **`@rensaar`**. GitHub Packages requires the scope to equal
the repo owner, and both repos live in the **`rensaar`** GitHub organisation:
`rensaar/rensaar-ui` and `rensaar/rensaar-ui-ref-impl-app`. Packages:
`@rensaar/tokens`, `@rensaar/ui` and `@rensaar/eslint-config`.

---

## 4. Packages

### 4.1 `@rensaar/tokens`

Framework-free design values. [`TOKENS.md`](TOKENS.md) says how to change them.

- `src/tokens.json`: the values in the W3C Design Tokens format, generated.
- `src/fonts/`, `src/brand-mark/`: Inter, JetBrains Mono and Hind as WOFF2, and
  the four sun marks.
- `build/`: the generator and the contrast logic.
- Exports: `.` (typed constants, for charts, canvas and email),
  `./tokens.css`, `./tokens.json`, `./fonts/*`, `./brand-mark/*`.

The CSS variables start with `--rw-`, so they never collide with Tailwind's
theme variables.

### 4.2 `@rensaar/ui`

- `theme.css`: the Tailwind theme (§6), generated. It imports
  `@rensaar/tokens/tokens.css`, which brings the fonts.
- `src/components/<Name>/`: the component, its unit tests and `index.ts`.
  Stories and docs pages live in `apps/storybook/src/components/<Name>/`, so
  the package carries no Storybook code (ADR 0005).
- `src/marketing/`: the blocks of a marketing page, exported only from
  `@rensaar/ui/marketing` (ADR 0018).
- `src/clerk/`: the look of Clerk's forms, exported only from
  `@rensaar/ui/clerk` (ADR 0019).
- `src/lib/`: `cn()` for merging classes, number and date formatting, and the
  shared settings for floating panels.
- Peers: `react`, `react-dom`, `tailwindcss`.

### 4.3 `@rensaar/eslint-config`

The `rensaar/no-literals` rule and its presets (§6.5). Apps use `app()`, `css()`
for their CSS files, and `classes()` to report a class the theme doesn't have.

---

## 5. From a token to the screen

```
the design system  ── pnpm design:import ─▶  design/web-ds/tokens.json
   │  pnpm tokens
   ├─▶ packages/tokens/src/tokens.json                 the W3C format
   ├─▶ packages/tokens/src/generated/tokens.css        --rw-* variables, fonts
   ├─▶ packages/tokens/src/generated/tokens.ts         typed constants
   ├─▶ packages/ui/theme.css                           Tailwind theme
   ├─▶ packages/ui/src/lib/theme-names.generated.ts    names for tailwind-merge
   └─▶ packages/eslint-config/src/tokens.generated.js  names for the lint rule
```

There are three tiers. Components use the second and their own part of the
third; apps use only the second.

| Tier      | What it holds                | Example                          |
| --------- | ---------------------------- | -------------------------------- |
| Primitive | Raw scales                   | `brand-600`, `space-4`           |
| Semantic  | What a value is for          | `color-text-muted`, `control-md` |
| Component | One component's measurements | `dialog-width-md`                |

Generated files are committed, so a pull request shows every effect of a token
change. `pnpm tokens:check` fails CI if one is out of date, and a test fails if a
file in the pinned copy was changed by hand. Storybook's
Foundations pages read the same files.

---

## 6. Tailwind CSS v4 setup

### 6.1 Principles

- **The whole theme is CSS**, in the generated `theme.css`. There is no
  `tailwind.config.js`.
- **Tailwind's defaults are removed.** `bg-blue-500` and `md:` produce nothing.
- **Names say what a thing is for** (`bg-subtle`, `text-muted`), never what
  colour it is. The raw ramps have no utilities.
- **Dark mode switches the variables**, not the classes. Components rarely
  need `dark:`.

### 6.2 Token to utility

| Tokens                                                    | Utilities                                                                                         |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `color-bg`, `-subtle`, `-muted`, `-inverse`               | `bg-default`, `bg-subtle`, `bg-muted`, `bg-inverse`                                               |
| `color-surface`, `-raised`, `-overlay`, …                 | `bg-surface`, `bg-surface-raised`, `bg-surface-overlay`                                           |
| `color-text`, `-strong`, `-muted`, …                      | `text-default`, `text-strong`, `text-muted`                                                       |
| `color-border`, `-strong`, `-field`, `-control`           | `border-default`, `border-strong`, `border-field`, `border-control`                               |
| `color-brand…`, `color-success…`, `-warning…`, `-danger…` | `bg-brand`, `text-brand-text`, `bg-danger-subtle`, `border-danger-border`                         |
| `color-chart-1…5`, `color-illo-*`, `color-avatar-*`       | `fill-chart-1`, `stroke-illo-line`, `bg-avatar-1`                                                 |
| Text styles                                               | `text-heading-1`, `text-lead`, `text-table-head`: size, line height, tracking and weight together |
| `font-size-*`, `font-*`                                   | `text-sm`, `text-md`, `font-sans`, `font-display`, `font-mono`                                    |
| `space-*`                                                 | `p-4`, `gap-2`, `mt-0.5`: the number times 4px, only steps on the scale                           |
| `control-*`, `icon-*`, `avatar-*`                         | `h-control-md`, `size-icon-md`, `size-avatar-lg`                                                  |
| `target-touch`, `target-compact`                          | `min-h-touch`, `size-target-compact`                                                              |
| `grid-gutter-*`, `page-margin-*`                          | `gap-gutter-desktop`, `px-margin-mobile`                                                          |
| `container-*`, `measure-*`                                | `max-w-app`, `max-w-prose`, `max-w-lead`                                                          |
| `radius-*`, `shadow-*`                                    | `rounded-md`, `shadow-lg`, `shadow-button-primary`                                                |
| `glass-*`                                                 | `glass`, `glass-float`, `glass-strong`                                                            |
| `duration-*`, `ease-*`, `z-*`                             | `duration-base`, `ease-enter`, `z-modal`                                                          |
| `bp-tablet`, `bp-desktop`, `bp-wide`                      | `tablet:`, `desktop:`, `wide:`, and `@tablet:`, `@desktop:`, `@wide:` for containers              |
| Component tokens                                          | `max-w-dialog-width-md`, `gap-field-gap`: `@rensaar/ui` only                                      |

Storybook's Foundations pages show every token with its utility.

### 6.3 Base styles

`theme.css` also styles what Tailwind leaves plain: body text, links, inline
code, the focus ring, the cursor on disabled controls, and a hairline colour
for a bare `border`.

### 6.4 What a consuming app writes

```css
@import "tailwindcss";
@import "@rensaar/ui/theme.css";
@source "../node_modules/@rensaar/ui/dist"; /* Tailwind does not scan node_modules */
```

The fonts are self-hosted and load with the theme, in any framework.

### 6.5 Guards

| Guard                              | What it catches                                                |
| ---------------------------------- | -------------------------------------------------------------- |
| `rensaar/no-literals` (ADR 0013)   | A colour, size, duration or layer written by hand              |
| `no-unknown-classes` (ADR 0025)    | The same, in stories and in the apps                           |
| `packages/ui/test/classes.test.ts` | A class the theme doesn't have, such as a misspelt name        |
| `packages/ui/test/theme.test.ts`   | Tailwind defaults creeping back, or a utility losing its token |
| `pnpm tokens:check`                | A generated file out of date                                   |
| `pnpm check:contrast`              | A colour pair below its ratio, in either theme                 |

Tailwind v4 sets the browser support: Safari 16.4+, Chrome 111+, Firefox 128+.

### 6.6 Styles for maps

Apps that draw a map use these. Once the site map has moved to its app
(ADR 0024) little here will use them, but they are public: removing or renaming
one is a breaking change. `packages/ui/test/theme.test.ts` guards them.

| What                    | Names                                                                  |
| ----------------------- | ---------------------------------------------------------------------- |
| Tokens, read in code    | every `color-map-*` and `map-*` of `@rensaar/tokens`                   |
| Colours                 | `bg-map-*`, `fill-map-*`, `stroke-map-*`, `text-map-*`                 |
| Chrome over a map       | `map-surface`, `map-focus`, `map-marquee`                              |
| Places on a map         | `bottom-map-foot`, `bottom-map-foot-narrow`, `top-canvas-beside-tools` |
| A map beside its panels | `grid-cols-review`, `-details`, `-summary`                             |
| A map over a sheet      | `grid-rows-sheet-peek`, `-half`, `-full`                               |

---

## 7. Responsive design

- **Mobile first**, with the design system's breakpoints only: `tablet:`
  (600px), `desktop:` (1024px) and `wide:` (1280px, for four cards across).
- **Content adapts to its container** where it can sit in a narrow column of a
  wide screen: a description list, a stepper. These use `@tablet:` and
  `@desktop:`. Page layout, dialogs and the app shell follow the viewport.
- **What changes:** the sidebar is pinned from desktop and a sheet below it;
  dialogs become bottom sheets on phones; drawers go full width; forms are one
  column; a wide table is better shown as a `RecordList`.
- **Touch** is a different question from width: under `pointer: coarse`
  controls grow to 44px, and small ones get an invisible 44px target.
- Every component is checked at 360, 768 and 1280px.

---

## 8. Components

### 8.1 Foundation

- **Radix UI primitives** for behaviour (dialogs, menus, tabs, selects),
  downshift for the combobox and DayPicker for calendars (ADR 0006), Recharts
  for charts (ADR 0017). Plain
  elements for the rest.
- **`cva`** for variants and **`cn()`** for merging classes.
- `ref` and `className` pass through; `asChild` where an app needs its own
  link; controlled and uncontrolled inputs.
- `"use client"` only where needed, checked in the built files.
- No `next/*` imports. Links take the app's own component through `asChild`.

### 8.2 Catalogue

| Group                 | Components                                                                                                                                                                                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Actions               | Button, Menu, AccountMenu, ThemeSwitch                                                                                                                                                                                                                                               |
| Forms                 | Field, Input, SearchInput, Textarea, NumberInput, Select, Combobox, MultiSelect, RemoveButton, Checkbox, CheckboxMark, RadioGroup, Switch, Slider, RangeSlider, SegmentedControl, DatePicker, DateRangePicker, FileUpload, OtpInput, InlineEdit, StickySaveBar, FormSection, FormRow |
| Content               | Card, Badge, Count, StatusDot, Avatar, AvatarStack, DescriptionList, EmptyState, Illustrations, StatCard, Timeline, Accordion, Heading, Text, Amount, Icon, Kbd, Shortcut                                                                                                            |
| Data                  | Table, BulkBar, RecordList, Pagination, FilterBuilder, SavedViews, Tree, BarChart, LineChart, StackedBarChart, DonutChart, ChartLegend, ChartLoading, ChartEmpty, ChartError                                                                                                         |
| Navigation and layout | AppShell, AuthShell, AuthPanel, PageHeader, Breadcrumb, Tabs, Stepper, CommandPalette, WorkspaceSwitcher, Container, Grid, SkipLink, BrandMark                                                                                                                                       |
| Canvas                | Canvas, CanvasToolbar, ToolButton, ToolHint, ZoomControls, LayerPanel, CanvasLegend, ScaleBar, NorthArrow, Inspector, SplitPane, JobProgress, StatusBar                                                                                                                              |
| Feedback              | Alert, Banner, ConnectionBanner, Toast, NotificationCentre, Progress, Spinner, Skeleton, SystemPage, OfflinePage, UpgradePrompt, UpgradeDialog, OnboardingChecklist, SetupPill                                                                                                       |
| Overlays              | Dialog, Drawer, Popover, HoverCard, Tooltip, KeyboardShortcuts                                                                                                                                                                                                                       |
| Marketing (subpath)   | SiteNav, SiteLogo, Hero, LogoStrip, FeatureGrid, StatsBand, Pricing, CtaBand, SiteFooter, Section, Reveal                                                                                                                                                                            |
| Setup                 | ThemeProvider, ThemeScript, `clerkAppearance` (subpath)                                                                                                                                                                                                                              |

Most have a card in `design/web-ds/components/`. The rest follow the
nearest card and the brand book.

### 8.3 States and accessibility

- Hover, pressed, focus, disabled and invalid are built into the components
  from tokens. Apps don't restyle them.
- WCAG 2.2 AA: everything works from the keyboard, focus is always visible,
  every field has a label, reduced motion is respected.
- axe runs on every story in both themes; a violation fails the test.

### 8.4 Adding a token or a component

- **Does it belong here?** Only if an unrelated product could use it
  unchanged. A component that knows one product lives in that product's
  repository (ADR 0024).
- **A missing value, look, variant or component:** stop and ask the design
  system's owner. It comes back as a new version, which
  [`TOKENS.md`](TOKENS.md) says how to import.
- **A component the design system has a card for:** match the card.
- **Keyboard behaviour, screen-reader text, prop names, and fixes that don't
  change the look:** decide here, and say so in the pull request.

---

## 9. Testing

[`TESTING.md`](TESTING.md) is the testing strategy: what to test, in which layer,
and what not to test. Read it before you write, change or remove a test. These
are the tools it uses:

| Layer           | Tool                                                                                                                                                                                                                                                  | Runs                     |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Types           | `tsc --noEmit`                                                                                                                                                                                                                                        | CI                       |
| Lint and format | ESLint (flat config), Prettier, the guards in §6.5                                                                                                                                                                                                    | CI, pre-commit           |
| Unit and logic  | Vitest + Testing Library (jsdom)                                                                                                                                                                                                                      | CI                       |
| Interaction     | Storybook `play` functions via the Storybook Vitest addon (real browser, Playwright Chromium), once per theme (`storybook-light`, `storybook-dark` projects; stories tagged `map` run after them in `storybook-maps-light` and `storybook-maps-dark`) | CI                       |
| Accessibility   | Storybook a11y addon (axe), `parameters.a11y.test: "error"`: any violation fails the story's test, in both themes                                                                                                                                     | CI                       |
| Fidelity        | Each component beside its design card, light and dark, at three widths (ADR 0014)                                                                                                                                                                     | By hand, shown in the PR |
| Tokens          | `pnpm tokens:check` and `pnpm check:contrast`                                                                                                                                                                                                         | CI                       |
| Packaging       | `publint`, `@arethetypeswrong/cli`, a pack-and-install smoke test                                                                                                                                                                                     | CI                       |
| Directives      | Test that built client components start with `"use client"`                                                                                                                                                                                           | CI                       |

**Stories per component:** one for each variant and state that looks or behaves
differently, including disabled, focus, error, long-content and empty states.
Each runs in light and dark. A width gets its own story only to check what that
width changes ([ADR 0020](adr/0020-test-each-behaviour-once.md)).

---

## 10. Build and package shape

- ESM-only, `"type": "module"`, TypeScript declarations, source maps.
- An `exports` map with a root entry, per-component subpaths, `./marketing`,
  `./clerk` and `./theme.css` (fonts come from `@rensaar/tokens/fonts/*`).
- `"sideEffects": ["**/*.css"]` so JavaScript tree-shakes and CSS doesn't.
- Build with `tsc`, one ES module per source file, so `"use client"`
  survives; the directive test checks it (ADR 0005).
- Node: an LTS that Storybook 11 supports (22.12+); the repo uses Node 26. Pin it in
  `.nvmrc` and `engines`.
- Peers: React 19 and Tailwind CSS 4.1+ (`theme.css` needs Tailwind v4).
- Checked in CI (ADR 0007): `pnpm check:package` (`publint --strict`,
  `attw` with the `esm-only` profile, `"use client"` in the built files) and
  `pnpm test:smoke`, which installs the packed tarballs into fresh Next.js
  and Vite apps, builds both and opens every Storybook page in them.

---

## 11. Releasing to GitHub Packages

### 11.1 Publishing (library)

- Each package's `package.json`:
  `"publishConfig": { "registry": "https://npm.pkg.github.com" }` and a
  `repository` field pointing at the GitHub repo.
- Repo `.npmrc`: `@rensaar:registry=https://npm.pkg.github.com`.
- **Changesets flow:** every PR that changes a package adds a changeset →
  `changesets/action` on `main` opens a "Version packages" PR → merging it
  publishes. The workflow publishes with `GITHUB_TOKEN`
  (`packages: write`) and opens the pull request, pushes and tags as the
  `rensaar-release` GitHub App, so CI runs on it (ADRs 0007 and 0009).
- Semver: the major version follows the Web Design System (ADR 0012). Minor
  for new components or tokens; patch for fixes. A breaking API change
  within the same major version needs an ADR and a migration note.

### 11.2 Installing (apps)

GitHub Packages needs authentication even to read.

- **Developers:** a personal access token (classic, `read:packages`), kept
  in the OS secret store and exposed as `NPM_TOKEN`; `~/.npmrc` holds
  `//npm.pkg.github.com/:_authToken=${NPM_TOKEN}`. Step by step in
  [`PACKAGE-ACCESS.md`](PACKAGE-ACCESS.md).
- **npm / pnpm**, in the app's `.npmrc`, the registry only:
  ```
  @rensaar:registry=https://npm.pkg.github.com
  ```
  The `_authToken` line lives in the user `~/.npmrc` (in CI, written there
  by a step), because pnpm ignores `${NPM_TOKEN}` in a project `.npmrc`
  (ADR 0008).
- **Bun**, in `bunfig.toml`:
  ```toml
  [install.scopes]
  "rensaar" = { url = "https://npm.pkg.github.com", token = "$NPM_TOKEN" }
  ```
- **GitHub Actions in a `rensaar` repo:** give that repo read access in the
  package's settings, then use `GITHUB_TOKEN`.
- **Apps in other organisations (e.g. SolarLayout):** the scope stays
  `@rensaar`; only authentication changes, because a workflow's
  `GITHUB_TOKEN` can't read another organisation's private packages.
  - A machine account (e.g. `rensaar-packages-bot`), member of `rensaar`
    with read access to the packages, so access doesn't depend on a person.
  - Its classic token, `read:packages` only, stored as a SolarLayout
    organisation secret `NPM_TOKEN` shared with the app repos, and as
    `NPM_TOKEN` in each app's Vercel project. Rotate it on a schedule.
  - Developers on those apps join a read-only `ui-consumers` team in
    `rensaar` and use their own classic `read:packages` token.
  - If cross-org token management becomes a burden, a private npmjs.com
    organisation (one token for every GitHub org) is the fallback.
- **Vercel:** add `NPM_TOKEN` as an environment variable, and write the
  `_authToken` line to the build's `~/.npmrc` before the install (ADR 0008).
- Never commit a token.

---

## 12. Documentation

Storybook is the documentation site.

- **Introduction:** what the library is, install, Tailwind setup, theming.
- **Foundations:** every token with its sample, utility, value and use, read
  from the generated files so the pages can't go stale.
- **Components:** a `Card` story matching the design card, every variant and
  state, prop tables, and when to use what.
- **Marketing** and **Pages:** the marketing blocks, and whole pages composed
  from components: the dashboard, a project, settings, plant parameters, the
  editor, the landing page and the sign-in pages.
- Every story is also a test, in both themes.

In the repo:

| File                                          | For                                          |
| --------------------------------------------- | -------------------------------------------- |
| `README.md`                                   | Installing and setting up                    |
| `CONTRIBUTING.md`                             | Adding or changing a component               |
| `design/web-ds/README.md`                     | The brand book: the design rules             |
| `docs/TOKENS.md`                              | Where values come from; a new design version |
| `docs/MIGRATING-2.0.md`                       | Moving an app from version 1                 |
| `docs/RELEASING.md`, `docs/PACKAGE-ACCESS.md` | Publishing; installing from GitHub Packages  |
| `docs/adr/`                                   | Why things are as they are                   |
| `docs/archive/`                               | Superseded documents                         |

Storybook is built for `main` and for every pull request. It is deployed to
Vercel at `storybook.rensaar.com`, behind deployment protection, only by hand, with the Deploy workflow
([ADR 0022](adr/0022-deploy-storybook-by-hand.md); README ▸ Deployment).
| [0023](adr/0023-maplibre-for-maps.md) | MapLibre for maps | Accepted |
| [0024](adr/0024-app-components-live-in-the-app.md) | An app's components live in the app | Accepted |
| [0025](adr/0025-lint-for-unknown-classes.md) | A lint rule for classes the theme doesn't have | Accepted |

---

## 13. Reference app (`rensaar-ui-ref-impl-app`)

- Next.js (latest stable, App Router, TypeScript), installing
  `@rensaar/ui@^2` **from GitHub Packages**: never a workspace link or
  `file:` path.
- Follows the README's install and setup steps word for word. If they don't
  work, fix the library docs, not the app.
- Uses the `app()` lint preset.
- Shows: the app shell, a dashboard with figures and
  `Amount`, a form with every field type, a data table, a dialog flow,
  settings with the light/dark switch, at 360 / 768 / 1280px.
- Theme set before first paint (a small inline script or `next-themes` with
  `attribute="data-theme"`), no flash.
- Playwright smoke tests and axe checks on each page; moved to each new
  library release by hand, on its release day; deploys to Vercel with
  `NPM_TOKEN`.
- It is the release smoke test: if a release breaks it, it would break real
  apps.

---

## 14. Definition of done

**A component is done when:**

1. It matches its design card in light and dark, at 360, 768 and 1280px.
2. It uses only theme utilities, with no lint exceptions.
3. It has stories for every variant and state, and a `Card` story.
4. Its tests follow [`TESTING.md`](TESTING.md) and pass; axe and contrast pass.
5. It has a docs page: when to use it, dos and don'ts.
6. It is exported from the package entry and its own subpath.
7. It has a changeset.
8. Its pull request shows screenshots: new, or before and after.

**Process:** branches and pull requests into `main`; CI must pass; one review.

---

## 15. Decisions log

| ADR                                                       | Decision                                                        | Status                |
| --------------------------------------------------------- | --------------------------------------------------------------- | --------------------- |
| [0001](adr/0001-architecture.md)                          | Monorepo, React, Tailwind v4, Radix, Storybook, GitHub Packages | Amended by 0010       |
| [0002](adr/0002-typescript-6.md)                          | TypeScript 6                                                    | Accepted              |
| [0003](adr/0003-tokens-and-theme-build.md)                | How version 1 built its tokens                                  | Superseded by 0011    |
| [0004](adr/0004-storybook-11.md)                          | Storybook 11                                                    | Accepted              |
| [0005](adr/0005-component-layout-and-build.md)            | Stories in the app, unbundled build with `tsc`                  | Amended by 0018       |
| [0006](adr/0006-combobox-and-date-libraries.md)           | downshift, DayPicker and date-fns                               | Accepted              |
| [0007](adr/0007-packaging-and-release.md)                 | Package checks and the release workflow                         | Amended by 0012, 0022 |
| [0008](adr/0008-registry-token-in-user-npmrc.md)          | The registry token stays in the user's `~/.npmrc`               | Accepted              |
| [0009](adr/0009-release-app-token.md)                     | Releases act as a GitHub App                                    | Accepted              |
| [0010](adr/0010-build-from-the-web-design-system.md)      | Build from a pinned copy of the Web Design System               | Accepted              |
| [0011](adr/0011-token-source-and-generation.md)           | Tokens generated from the pinned copy                           | Accepted              |
| [0012](adr/0012-versions-follow-the-web-design-system.md) | Version 2 in one release, no aliases                            | Accepted              |
| [0013](adr/0013-no-design-literals.md)                    | A lint rule against handwritten values                          | Accepted              |
| [0014](adr/0014-compare-components-with-their-cards.md)   | Compare with the design cards by eye                            | Accepted              |
| [0015](adr/0015-soft-edges-for-text-fields.md)            | Softer edges for text fields at rest                            | Accepted              |
| [0016](adr/0016-accepted-accessibility-exceptions.md)     | The accessibility exceptions the owner accepted                 | Accepted              |
| [0017](adr/0017-recharts-for-charts.md)                   | Recharts for charts                                             | Accepted              |
| [0018](adr/0018-marketing-subpath.md)                     | Marketing blocks in their own subpath                           | Accepted              |
| [0019](adr/0019-sign-in-with-clerk.md)                    | Clerk's forms, with our look and no Clerk dependency            | Accepted              |
| [0020](adr/0020-test-each-behaviour-once.md)              | Each behaviour tested once, in the layer that can see it        | Accepted              |
| [0021](adr/0021-token-aliases.md)                         | A token may point at its own tier or a lower one                | Accepted              |
| [0022](adr/0022-deploy-storybook-by-hand.md)              | Storybook deploys by hand, like the team's other sites          | Accepted              |
