# Rensaar UI: architecture and guidelines

The shared React component library for every Rensaar web app, and the
reference Next.js app that consumes it.

| | |
|---|---|
| Library repo | `rensaar-ui` (this repo) |
| Reference app repo | `rensaar-ui-ref-impl-app` (sibling folder) |
| Package registry | GitHub Packages (private, npm protocol) |
| Brand authority | **Rensaar Design System**, version 1 |
| Status | Agreed direction, before implementation |

---

## 1. The Rensaar Design System is the authority

The **Rensaar Design System** is Rensaar Private Limited's approved brand
design system for everything the company produces, and that includes every UI
app. This library is one way of carrying that system into code. **The library
does not define the brand. It implements it.**

- **Where it lives.** The design system artifact
  (https://claude.ai/code/artifact/362d7ca3-5111-4edd-8f1a-1b4d017c33d5) is
  the only place the brand is edited. The `rensaar-design-system` Claude
  plugin carries a reviewed, versioned copy of it: `assets/tokens.json`,
  `assets/tokens.css`, `assets/bundle.css`, fonts, brand marks and
  `references/brand-book.md`.
- **How to consult it.** In Claude Code, invoke the skill
  `/rensaar-design-system:rensaar-design-system`. It says which source it
  used and which version. Read `references/brand-book.md` and
  `references/formats.md` (section "Web pages, app screens, HTML email")
  before building or restyling anything.
- **Order of precedence.** Design system brand book > design system tokens >
  this document > component code. If this document disagrees with the design
  system, the design system wins and this document must be corrected.
- **Nothing invented.** Use only the system's colours, fonts, spacing,
  radii, shadows, mark and components. No new hues, no rounded cards, no
  other logo. If an app needs something the design system does not have, see
  §8.4 (extensions).

### 1.1 Brand rules the library must enforce

This is a summary only. The brand book is the full text.

- **Colour.** One mono scheme: light ground `color-bg`, ink `color-text`,
  one steel accent `color-accent`, 100–900 ramps for neutral and accent.
  `color-surface` is only for recessed fills (inputs, code blocks).
  `color-divider` draws decorative hairlines; `color-border-control` edges
  anything you click or type into. The `color-accent-2-*` tokens are a
  machine-derived stand-in: treat them as the same role as accent and do not
  expose them as a separate colour.
- **Themes.** Light first; dark via `data-theme="dark"` on `<html>`. Every
  ramp reverses in dark, so the same step name keeps the same meaning in both
  themes.
- **Contrast.** Every text pair ≥ 4.5:1, every control edge, focus ring and
  icon ≥ 3:1, in both themes.
- **Type.** Barlow Condensed 600 for headings, titles and button labels;
  Barlow for body (15px); Barlow Semi Condensed for figures and dense data;
  Hind in every stack, which supplies ₹ and Devanagari; JetBrains Mono for code, IDs and commands only. Headings step down
  on tablet and mobile. Amounts use Indian grouping: `₹ 4,82,500`.
- **Shape.** Square corners. Cards, figures, dialogs and framed buttons are
  blueprint objects: a 1px hairline with "+" registration marks at each
  corner. Cards and figures are never filled. The primary button is the one
  solid object. Only code blocks keep a radius (`radius-sm`).
- **Sun mark.** A plain solid disc in the accent, the only round shape.
  Never put it in a blueprint frame.
- **Imagery and icons.** Photos go through the duotone treatment inside a
  blueprint frame. Lucide icons at stroke 1.5. No emoji.
- **Layout.** A visible modular grid: 4 / 8 / 12 columns below 600px /
  600–1023px / 1024px and up. Touch targets 44px; touch-screen field text
  16px.
- **States.** Themed, never browser defaults: hover and pressed from the
  accent ramp, `:focus-visible` outline 2px accent with a 2px offset,
  disabled at 45% opacity, `::selection` an accent tint.

---

## 2. Decisions at a glance

| Area | Decision | Why |
|---|---|---|
| Distribution | Private npm packages under one scope, on GitHub Packages | Every app installs a versioned dependency; access follows GitHub permissions |
| Repo layout | Library monorepo (Turborepo + pnpm workspaces); reference app in its own repo | The app consumes the *published* package exactly as real apps will |
| Package manager (library) | pnpm | Mature workspaces, Changesets support, strict dependency resolution |
| Package manager (apps) | Any: npm, pnpm or Bun | The registry speaks the npm protocol; only the scope config differs |
| Framework target | React 19; Next.js App Router first, but no `next/*` imports in the library | Works in Next.js and in Vite, Remix and other React setups |
| Styling | Tailwind CSS v4 (latest stable), CSS-first `@theme`, default theme removed | Semantic tokens only; brand rules enforced by the build |
| Behaviour and accessibility | Radix UI primitives | Tested focus, keyboard and ARIA behaviour; no styling of its own |
| Variants | `class-variance-authority` + `tailwind-merge` | Typed variants; safe class overrides |
| Icons | `lucide-react`, wrapped at stroke 1.5 | Brand rule |
| Workshop and docs | Storybook 11 (latest stable; ADR 0004), MDX docs, CSF factories | Industry standard; tests, a11y and docs in one place |
| Tests | Vitest, Testing Library, Storybook Vitest addon, axe | Unit, interaction and accessibility tests in CI |
| Visual regression | Deferred: a Storybook preview per PR for now; Chromatic after 1.0 (decided 13 Dec 2026, §15) | Catches unintended visual change once the catalogue is approved |
| Build | ESM-only, per-component entry points, TypeScript declarations | Tree-shaking; modern bundlers |
| Versioning | Changesets; major version = design system version (V1 → `1.x.y`) | Changelogs and semver handled from PRs |
| Docs hosting | Storybook static build on Vercel with deployment protection | Private to the team |

---

## 3. Repositories

```
codebase/
├─ rensaar-ui/                         library monorepo (this repo)
│  ├─ packages/
│  │  ├─ tokens/        @rensaar/tokens   tokens generated from the design system
│  │  └─ ui/            @rensaar/ui       React components, theme.css, fonts
│  ├─ apps/
│  │  └─ storybook/                        workshop, tests and documentation site
│  ├─ scripts/
│  │  ├─ sync-design-system.ts             imports the design system from the plugin
│  │  ├─ check-design-system-source.ts     fails on hand edits to the import
│  │  └─ check-contrast.ts                 contrast gate for both themes
│  ├─ eslint-rules/rensaar.js              the lint guards (§6.6)
│  ├─ docs/                                this document, ADRs, the build prompt
│  ├─ .changeset/
│  ├─ .github/workflows/                   ci.yml, docs.yml, release.yml, storybook.yml
│  ├─ CLAUDE.md                            standing rules for Claude Code sessions
│  └─ turbo.json, pnpm-workspace.yaml, tsconfig.base.json, ...
└─ rensaar-ui-ref-impl-app/            Next.js reference app (separate repo)
```

The npm scope is **`@rensaar`**. GitHub Packages requires the scope to equal
the repo owner, and both repos live in the **`rensaar`** GitHub organisation:
`rensaar/rensaar-ui` and `rensaar/rensaar-ui-ref-impl-app`. Packages:
`@rensaar/tokens` and `@rensaar/ui`.

---

## 4. Packages

### 4.1 `@rensaar/tokens`

Generated, framework-free design tokens. No hand-written values.

- `src/source/`: the imported design system files (read-only, see §5),
  including the interface fonts and the sun marks.
- `build/`: the generator (`pnpm --filter @rensaar/tokens generate`) and the
  contrast logic. It writes three files, all committed and checked in CI
  (`generate --check`):
  - `src/generated/tokens.css`: all raw variables, prefixed `--rs-` (for
    example `--rs-color-bg`), for `:root` / `[data-theme="light"]` and
    `[data-theme="dark"]`, plus the `@font-face` rules.
  - `src/generated/tokens.ts`, re-exported from `index.ts`: typed constants
    (for charts, canvas, emails and other places CSS variables cannot reach).
  - `packages/ui/theme.css`: the Tailwind theme (§6).
- Exports: `.` (constants), `./tokens.css`, `./tokens.json` (passed through
  for tools), `./fonts/*`, `./brand-mark/*`, `./photography/*`.

The `--rs-` prefix keeps the raw variables separate from Tailwind's theme
variables of the same name (`--color-bg`), which avoids circular
`var()` references.

### 4.2 `@rensaar/ui`

The component library.

- `theme.css`: the Tailwind v4 theme (§6), generated by `@rensaar/tokens`.
  Consumers import it; it imports `@rensaar/tokens/tokens.css`, which brings
  the fonts (§6.4). `@rensaar/tokens` is a dependency of `@rensaar/ui`.
- `src/components/<Name>/`: `<Name>.tsx`, `<Name>.test.tsx` (unit tests,
  jsdom + Testing Library) and `index.ts`. Its stories and docs page,
  `<Name>.stories.tsx` and `<Name>.mdx`, live in
  `apps/storybook/src/components/<Name>/`, so the package carries no
  Storybook code (ADR 0005).
- `src/lib/`: `cn()` (`clsx` + `tailwind-merge` configured for the custom
  theme), formatting helpers (Indian-grouped amounts), hooks.
- Peer dependencies: `react`, `react-dom`. `tailwindcss` is a peer dependency
  of the consuming app, not bundled.

---

## 5. Getting the design system into the repo

The package has to ship real values, and CI cannot reach the artifact or the
plugin. So the library keeps **one controlled, read-only import** of the
design system inside `packages/tokens/src/source/`. The artifact stays the
only place the brand is edited.

- **What is imported:** `tokens.json`, the WOFF2 fonts the interface uses,
  the four sun-mark SVGs, the reference photograph (for the imagery docs and
  examples) and the plugin's `SNAPSHOT.json` (artifact version, file hashes).
- **What is not imported:** the brand book, `formats.md` and `bundle.css`.
  Contributors read these through the plugin skill, so there is no second
  copy of the brand text to drift. `tokens.css` is regenerated, not copied.
- **How:** `pnpm sync:design-system` copies those files from the installed
  `rensaar-design-system` plugin (found from the skill's base directory, or
  `RENSAAR_DS_PATH`) and writes `source/IMPORTED_FROM.json`: plugin version,
  artifact version, date, and a hash for each file.
- **Rules:**
  - The files are marked "generated, do not edit".
  - CI recomputes the hashes and fails if anything under `source/` differs
    from `IMPORTED_FROM.json`.
  - A refresh happens only on a branch, through a PR, with a Changeset:
    *minor* for added or changed tokens, *patch* for fixes.
  - When the plugin itself is behind the artifact, update the plugin first
    with `/rensaar-design-system:sync`, then import.

```
design system artifact ──/rensaar-design-system:sync──▶ plugin (reviewed copy)
                                                             │
                                          pnpm sync:design-system (PR)
                                                             ▼
                                packages/tokens/src/source ──build──▶ tokens.css, theme.css, index.ts
```

---

## 6. Tailwind CSS v4 setup

### 6.1 Principles

- **CSS-first configuration.** The whole theme is an `@theme` block in
  `theme.css`. No `tailwind.config.js`.
- **Remove the defaults.** `--color-*`, `--font-*`, `--font-weight-*`,
  `--text-*`, `--leading-*`, `--tracking-*`, `--radius-*`, `--shadow-*`,
  `--inset-shadow-*`, `--drop-shadow-*`, `--text-shadow-*`, `--breakpoint-*`
  and `--container-*` are all set to `initial`, and replaced only with
  Rensaar tokens. `bg-blue-500` and `rounded-xl` then
  don't exist, so off-brand styles fail at build time instead of in review.
- **Semantic names.** Utilities say what a thing is for (`bg-bg`,
  `text-muted`, `border-control`), never what colour it is.
- **Dark mode by variables, not classes.** The raw `--rs-*` variables switch
  under `[data-theme="dark"]`; the Tailwind theme refers to them with
  `@theme inline`, so utilities change automatically. Components should
  almost never need `dark:`.
- **`theme.css` is generated** from `tokens.json` by the tokens build, so it
  can't drift from the design system.

### 6.2 Token → Tailwind mapping

| Design system token | Raw variable | Tailwind theme variable | Example utilities |
|---|---|---|---|
| `color-bg` | `--rs-color-bg` | `--color-bg` | `bg-bg` |
| `color-surface` | `--rs-color-surface` | `--color-surface` | `bg-surface` (inputs, code only) |
| `color-text` | `--rs-color-text` | `--color-ink` | `text-ink` |
| `color-text-muted` | `--rs-color-text-muted` | `--color-muted` | `text-muted` |
| `color-accent` | `--rs-color-accent` | `--color-accent` | `bg-accent`, `text-accent`, `outline-accent` |
| `color-accent-100…900` | `--rs-color-accent-N` | `--color-accent-N` | `bg-accent-100`, `hover:bg-accent-700` |
| `color-neutral-100…900` | `--rs-color-neutral-N` | `--color-neutral-N` | `bg-neutral-200` |
| `color-divider` | `--rs-color-divider` | `--color-divider` | `border-divider` (hairlines) |
| `color-border-control` | `--rs-color-border-control` | `--color-control` | `border-control` (controls) |
| `color-scrim` | `--rs-color-scrim` | `--color-scrim` | `bg-scrim` (dialog backdrop) |
| `color-error`, `color-warning`, `color-success` | `--rs-color-<status>` | `--color-<status>` | `text-error`, `border-error` |
| `color-<status>-100…900` | `--rs-color-<status>-N` | `--color-<status>-N` | `bg-success-100`, `text-warning-800` |
| `color-accent-2-*` | generated, **not exposed** | — | — |
| `shadow-sm/md/lg` | `--rs-shadow-*` | `--shadow-sm/md/lg` | `shadow-md` |
| `space-1` (3.4px) | `--rs-space-1` | `--spacing` | `p-1`…`p-8`: see §6.3 |
| `radius-sm` | `--rs-radius-sm` | `--radius-code` | `rounded-code` (code blocks only) |
| `font-heading/body/dense/mono` | `--rs-font-*` | `--font-heading/body/dense/mono` | `font-heading`, `font-mono` |
| `bp-tablet`, `bp-desktop` | — | `--breakpoint-tablet: 600px`, `--breakpoint-desktop: 1024px` | `tablet:`, `desktop:` |
| text styles (`heading-1`…`kicker`, `data`…, and the `-tablet` / `-mobile` heading steps) | — | `--text-<style>` with `--line-height`, `--letter-spacing`, `--font-weight` sub-values | `text-heading-1`, `tablet:text-heading-1-tablet`, `text-caption` |
| font weights used by the text styles and fonts | — | `--font-weight-normal/medium/semibold/bold` (400/500/600/700) | `font-semibold` |
| `target-touch`, `target-min` | `--rs-target-*` | `--spacing-touch`, `--spacing-min` | `min-h-touch`, `size-touch` |
| `grid-gutter-*`, `page-margin-*` | `--rs-*` | `--spacing-gutter-<vp>`, `--spacing-margin-<vp>` | `gap-gutter-desktop`, `px-margin-mobile` |
| `blueprint-mark-size`, `-offset`, `-stroke` | `--rs-blueprint-mark-*` | `--spacing-mark`, `--spacing-mark-offset`, `--spacing-mark-stroke` | `size-mark`, `-top-mark-offset`, `w-mark-stroke` |
| `color-blueprint-mark` | `--rs-color-blueprint-mark` | `--color-blueprint-mark` | `bg-blueprint-mark` |
| component tokens (1.4): `button-gap`, `choice-size`, `dialog-width`, … (lengths) | `--rs-<name>` | `--spacing-<name>` | `gap-button-gap`, `size-choice-size`, `tablet:max-w-dialog-width` |
| `sun-size`, `sun-gap` | `--rs-sun-*` | `--spacing-sun`, `--spacing-sun-gap` | `size-sun`, `gap-sun-gap` |
| `tag-tracking` | `--rs-tag-tracking` | `--tracking-tag` | `tracking-tag` |
| `radio-dot-inset` | `--rs-radio-dot-inset` | `--shadow-radio-dot` (inset ring in `color-bg`) | `peer-checked:shadow-radio-dot` |
| `choice-stroke` | `--rs-choice-stroke` | `@utility border-choice` | `border-choice` |
| `duration-state`, `easing-state` (1.5) | `--rs-duration-state`, `--rs-easing-state` | `--default-transition-duration`, `--default-transition-timing-function`, `@utility transition-state` | `transition-state motion-reduce:transition-none` |
| `easing-progress`, `easing-spinner` | `--rs-easing-*` | `--ease-progress`, `--ease-spinner` | `ease-progress` |
| `duration-progress` + `easing-progress`, `duration-spinner` + `easing-spinner` | `--rs-duration-*`, `--rs-easing-*` | `--animate-progress`, `--animate-spinner` (keyframes `rs-slide`, `rs-turn`, as in `bundle.css`) | `animate-spinner` |
| `duration-skeleton` + `easing-skeleton` (1.7) | `--rs-duration-skeleton`, `--rs-easing-skeleton` | `--animate-skeleton` (keyframes `rs-pulse`, as in `bundle.css`); held still with `motion-reduce:animate-none` | `animate-skeleton` |
| `duration-reduced` | `--rs-duration-reduced` | `@utility animation-reduced` | `motion-reduce:animation-reduced` |
| `bp-tablet`, `bp-desktop`, `container-max` | `--rs-*` | `--container-tablet`, `--container-desktop`, `--container-page` | `@tablet:`, `max-w-page` |

Tailwind v4 has no `--size-*` theme namespace: sizing utilities (`w-`, `h-`,
`min-h-`, `size-`) read `--spacing-*`, so the targets, gutters and margins
live there.

`theme.css` also sets themed base styles from the brand book's interaction
states: the body type, heading font, a 2px accent focus ring offset 2px,
the accent selection tint, and 0.45 opacity with `not-allowed` for disabled
controls.

### 6.3 Spacing

The design system's scale is 4px × 0.85: `space-1` 3.4px, `space-2` 6.8px,
`space-3` 10.2px, `space-4` 13.6px, `space-6` 20.4px, `space-8` 27.2px.
Setting Tailwind's base `--spacing` to `space-1` makes `p-1`, `p-2`, `p-3`,
`p-4`, `p-6` and `p-8` land exactly on the tokens. Steps the design system
doesn't define (`5`, `7`, odd larger values) are flagged by lint (§6.6); use
the layout tokens for page margins and gutters.

### 6.4 Fonts

- Self-hosted WOFF2 shipped in `@rensaar/tokens` (`@rensaar/tokens/fonts/*`,
  next to the `tokens.css` that declares them with `font-display: swap`; see
  ADR 0003). No font service, and nothing
  depends on `next/font`, so non-Next apps work the same way.
- Ship only the interface weights: Barlow Condensed 400/600, Barlow
  400/500/700 (+ italic 400), Barlow Semi Condensed 400/500/600, Hind
  400/600, JetBrains Mono 400/400 italic/600. Display weights are left out
  to keep the package small.
- Every stack includes Hind, so ₹ and Devanagari render correctly.
- Code uses the design system's monospace face, **JetBrains Mono**
  (`--font-mono`, styles `code` and `code-block`; added in design system
  plugin 1.1.0). Map it as `--font-mono` → `font-mono` in the theme.

### 6.5 What a consuming app writes

```css
/* app/globals.css */
@import "tailwindcss";
@import "@rensaar/ui/theme.css";
@source "../node_modules/@rensaar/ui/dist";   /* v4 does not scan node_modules */
```

```html
<html data-theme="light">  <!-- or "dark", set before first paint -->
```

### 6.6 Guards in CI

- The local ESLint rule `rensaar/no-off-brand-styles`
  (`eslint-rules/rensaar.js`) runs on `packages/ui/src` and fails on
  arbitrary values and properties (`p-[13px]`, `[mask-type:…]`), colour
  literals (hex, `rgb()`, `hsl()`, `oklch()`…), px literals, raw numbers in
  `style` objects, and spacing or sizing steps outside the token scale
  (only 0, 1, 2, 3, 4, 6, 8). The allow-list is per line: an
  `eslint-disable-next-line` with the reason. A deliberately bad fixture
  proves the rule fails (`packages/ui/test/lint-guards.test.ts`).
- A compile test (`packages/ui/test/theme.test.ts`) builds the theme with
  Tailwind and proves `bg-blue-500`, `rounded-xl`, `md:` and the other
  defaults produce no CSS.
- `pnpm check:design-system-source` (hashes of the import, §5) and
  `generate --check` (generated files current) run in CI.
- `check-contrast.ts` (a port of the plugin's `check_contrast.py`) checks
  every text pair ≥ 4.5:1 and every edge, ring and icon ≥ 3:1 in both themes.
- Tailwind v4 targets modern browsers (Safari 16.4+, Chrome 111+, Firefox
  128+). That is the library's support matrix; state it in the README.

---

## 7. Responsive design

- **Mobile-first**, with the design system's two breakpoints only:
  `tablet:` (≥ 600px) and `desktop:` (≥ 1024px).
- **Components respond to their container**, not the viewport, using
  Tailwind v4's built-in container queries (`@container`, `@md:` …). A
  `Card` or `Table` then adapts wherever an app places it.
- **Viewport breakpoints are for page layout**: `Container` and `Grid`
  (4 / 8 / 12 columns with the design system's gutters and margins).
- **Headings step down**: mobile and tablet sizes from the type tokens,
  built into `Heading` so apps don't repeat it.
- **Touch**: 44px targets on touch, 16px field text so iOS doesn't zoom;
  navigation wraps to a scrolling second row on mobile; dialogs sit at the
  bottom with stacked actions on mobile; tables scroll sideways in
  `TableWrap`.
- Every component's stories cover 360px, 768px and 1280px.

---

## 8. Components

### 8.1 Foundation

- **Radix UI primitives** for anything with behaviour (Dialog, RadioGroup,
  ToggleGroup for the segmented control, Popover, Tooltip, Select…).
  Plain elements for the rest.
- **`cva`** for variants, **`cn()`** (`clsx` + `tailwind-merge`, configured
  with the custom theme names) for merging classes.
- `forwardRef` / ref-as-prop, `className` passthrough, `asChild` where it
  makes sense, controlled and uncontrolled modes for inputs.
- `"use client"` only on components that need it. A test confirms the
  directive is still the first line in each built client file.
- No `next/*` imports. A `Link` slot / `asChild` lets apps pass `next/link`.

### 8.2 Catalogue (from the design system)

Each maps to a class in the design system's `bundle.css`. The CSS there is
the visual reference: match it, don't copy it.

| Component | Design system class | Notes |
|---|---|---|
| `Blueprint` | `.blueprint` + four corners | The frame used by Card, Figure, Dialog and framed buttons |
| `Button` | `.btn` `-primary` `-secondary` `-ghost` `-icon` `-block` | Primary is the one solid object; square, with corner marks |
| `Tag` | `.tag` `-accent` `-neutral` `-outline` | |
| `Field`, `Label`, `Input`, `Textarea` | `.field`, `.input` | Inputs use `color-surface` and `border-control` |
| `RadioGroup` | `.radio` + `.dot` | Radix |
| `SegmentedControl` | `.seg` + `.seg-opt` | Radix ToggleGroup |
| `Card` (+ `CardKicker`, `CardTitle`, `CardBody`, `CardMeta`) | `.card` … | Transparent, hairline, corner marks |
| Elevation | `.elev-sm/md/lg` | `shadow-*` utilities |
| `Nav` (+ `NavBrand`, `NavLinks`) | `.nav` … | Wraps to a scrolling row on mobile |
| `Table`, `TableWrap`, `NumCell` | `.table`, `.table-wrap`, `.num`, `.dense` | Tabular, right-aligned figures |
| `Dialog` | `.dialog-backdrop`, `.dialog` … | Radix; bottom sheet on mobile |
| `Duotone` / `Figure` | `.duotone` | Photo inside a blueprint frame |
| `Container`, `Grid`, `GridCell` | `.container`, `.grid`, `.span-*` | 4/8/12 columns |
| `BrandMark`, `Logo` | `.brand-mark` + SVGs | Clear space, minimum size; never framed |
| `Heading`, `Text` | type styles | Responsive heading steps |
| `Amount` | `.num` | `₹ 4,82,500` via `Intl.NumberFormat('en-IN')` |
| `Icon` | — | `lucide-react` at stroke 1.5, `currentColor` |
| `ThemeProvider`, `useTheme` | `data-theme` | Sets the attribute; no-flash script helper |

`.hr` exists but the design system prefers whitespace: provide `Divider`
only if an app really needs one.

### 8.3 States and accessibility

- States come from the design system: primary hover `accent-700`, pressed
  `accent-800`; ghost hover fills `accent-100` and deepens text to
  `accent-700`; `:focus-visible` 2px `accent` outline with a 2px offset;
  disabled 45% opacity; `::selection` accent tint. Build them into the
  components; apps don't restyle them.
- WCAG 2.2 AA: keyboard support for everything, visible focus, labels on
  every field, `aria-*` from Radix, `prefers-reduced-motion` respected.
- axe runs on every story in CI; violations fail the build.

### 8.4 Extensions (things the design system doesn't have yet)

Apps will need components the design system doesn't define (Checkbox,
Switch, Select, Toast, Tabs, Pagination, DatePicker…).

1. Build them **only** from existing tokens and the rules in the brand book
   (square, hairline, accent states, blueprint where framed).
2. Mark them `Extension` in Storybook and list them in
   `docs/EXTENSIONS.md` with the reasoning.
3. Get brand approval, then have the component added to the design system
   artifact, so the brand stays the single source.

---

## 9. Testing

| Layer | Tool | Runs |
|---|---|---|
| Types | `tsc --noEmit` | CI |
| Lint and format | ESLint (flat config), Prettier, the Tailwind guards in §6.6 | CI, pre-commit |
| Unit and logic | Vitest + Testing Library (jsdom) | CI |
| Interaction | Storybook `play` functions via the Storybook Vitest addon (real browser, Playwright Chromium), once per theme (`storybook-light`, `storybook-dark` projects) | CI |
| Accessibility | Storybook a11y addon (axe), `parameters.a11y.test: "error"`: any violation fails the story's test, in both themes | CI |
| Visual regression | Storybook preview deploy per PR (human review) now; Chromatic after 1.0 | CI on PRs |
| Contrast | `check-contrast.ts` on generated tokens | CI |
| Packaging | `publint`, `@arethetypeswrong/cli`, a pack-and-install smoke test | CI |
| Directives | Test that built client components start with `"use client"` | CI |

**Story matrix per component:** every variant × light/dark × 360 / 768 /
1280px, plus disabled, focus, error, long-content and empty states.

---

## 10. Build and package shape

- ESM-only, `"type": "module"`, TypeScript declarations, source maps.
- An `exports` map with a root entry, per-component subpaths and
  `./theme.css` (fonts come from `@rensaar/tokens/fonts/*`, §6.4).
- `"sideEffects": ["**/*.css"]` so JavaScript tree-shakes and CSS doesn't.
- Build with `tsc`, one ES module per source file, so `"use client"`
  survives; the directive test checks it (ADR 0005).
- Node: an LTS that Storybook 11 supports (22.12+); the repo uses Node 26. Pin it in
  `.nvmrc` and `engines`.
- Peers: React 19 and Tailwind CSS 4.1+ (`theme.css` needs Tailwind v4).
- Checked in CI (ADR 0007): `pnpm check:package` (`publint --strict`,
  `attw` with the `esm-only` profile, `"use client"` in the built files) and
  `pnpm test:smoke`, which installs the packed tarballs into fresh Next.js
  and Vite apps and builds both.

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
- Semver: the major version follows the design system (V1 → `1.x.y`). Minor
  for new components or tokens; patch for fixes. A breaking API change
  within the same design system version needs an ADR and a migration note.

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

- **Introduction:** what the library is, the design system's authority,
  install and Tailwind setup, the support matrix.
- **Foundations** (MDX, generated from `tokens.json`): colour (both
  themes, with contrast ratios), type, spacing, grid and viewports, shape and
  blueprint, sun mark, icons, imagery, interaction states. Each page's
  examples are stories, so they run as tests too; the contrast table comes
  from the generated `contrast` constant in `@rensaar/tokens`, the same
  check CI runs. A story on the Type page proves the self-hosted fonts load
  through the bundler.
- **Storybook's own chrome** (manager and docs pages) is themed from the
  token constants (`.storybook/rensaar-theme.ts`) and stays light. Every
  story paints its own `bg-bg` ground, so it reads correctly in either theme
  inside a docs page. The toolbar sets `data-theme` on `<html>` and the
  viewport (360 / 768 / 1280).
- **Components:** autodocs prop tables, usage guidance, dos and don'ts
  quoting the brand book, accessibility notes, copy-paste examples.
- **Patterns:** forms, data tables with amounts, page layouts, dialogs.
- **Extensions:** clearly labelled (§8.4).
- **Changelog:** from Changesets.

In the repo: `README.md` (install, setup, theming, contributing link),
`CONTRIBUTING.md` (how to add a component; definition of done, §14),
`docs/adr/` (short decision records), `CLAUDE.md` (standing rules for
Claude Code sessions).

Hosting: Storybook built statically and deployed to Vercel with deployment
protection, from `main`, with preview deploys on PRs.

---

## 13. Reference app (`rensaar-ui-ref-impl-app`)

- Next.js (latest stable, App Router, TypeScript), installing
  `@rensaar/ui@^1` **from GitHub Packages**: never a workspace link or
  `file:` path.
- Follows the README's install and setup steps word for word. If they don't
  work, fix the library docs, not the app.
- Shows: app shell with `Nav` and `BrandMark`, a dashboard with figures and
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

## 14. Governance and definition of done

**A component is done when:**

1. It matches the design system (brand book, tokens, `bundle.css`
   reference) in both themes.
2. It uses only theme utilities: no arbitrary values, no literals.
3. It has stories for every variant, state, theme and viewport.
4. Interaction and unit tests pass; axe passes; contrast passes.
5. It has docs: autodocs plus usage and dos and don'ts.
6. It is exported from the package entry and its subpath.
7. It has a changeset.

**Process:** feature branches and PRs into `main`; CI must pass; one review.
Design system imports only through `pnpm sync:design-system` PRs.
Extensions need brand approval (§8.4).

---

## 15. Decisions log

| Decision | Outcome |
|---|---|
| GitHub owner and package scope | The `rensaar` organisation; scope `@rensaar` (§3). Apps in other orgs authenticate as in §11.2 |
| Visual regression | Deferred. Storybook preview per PR with human review. 1.0 ships without it (decided 13 Dec 2026); add Chromatic (free tier first) after 1.0, taking the 1.0 catalogue as the first approved baseline |
| Monospace font | JetBrains Mono, added to the Rensaar Design System itself (artifact and plugin 1.1.0), not chosen by the library |
| Status colours and app components | Error, warning and success colours (with 100–900 ramps) and the app components (checkbox, switch, select, tabs, toast…) added to the design system itself (artifact and plugin 1.2.0), then mapped here (§6.2) |
| Blueprint corner marks | Their size, offset, stroke and colour (ink at 63%, 4.5:1 in both themes) added to the design system itself (artifact and plugin 1.3.0), so the Blueprint component draws them from tokens |
| Where the fonts ship | `@rensaar/tokens`, beside `tokens.css` (ADR 0003) |
| Generated files | Committed, and regenerated and compared in CI (ADR 0003) |
| Storybook version | 11, the latest stable when Phase 3 started, instead of the 10 originally written here (ADR 0004) |
| Stories and build | Stories and docs pages in `apps/storybook`, unit tests beside the components; the library builds per file with `tsc` (ADR 0005) |
| Combobox and date libraries | downshift for the combobox, DayPicker (`@daypicker/react`) and date-fns for the date picker, since Radix has neither (ADR 0006) |
| Package checks and release | `publint`, `attw` (CSS entries excluded), a dist `"use client"` check and a Next.js + Vite smoke test; the release job also needs `pull-requests: write`; first release `1.0.0` (ADR 0007) |
