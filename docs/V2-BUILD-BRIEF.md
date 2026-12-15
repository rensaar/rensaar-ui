> **How this brief was carried out.** The owner simplified its process in December 2026:
> one issue (#50) and one branch (`v2`) instead of seven, and no aliases or
> pre-releases (ADR 0012). The design system is not owned by this repo, as this
> brief says: the repo builds from a pinned copy of it (ADR 0010). The design
> rules below stand.

# Rensaar UI 2.0 — build brief for Claude Code

You are working in the **rensaar-ui** monorepo (`@rensaar/tokens`, `@rensaar/ui`, Storybook). Your job is to rebuild the library as **2.0** on the newly approved **Rensaar Web Design System v3.1**, with high visual fidelity and strict token discipline, and then move the two consuming apps onto it.

The work is tracked as one epic with seven child issues on GitHub. **Read them first; they are the scope.**

- Epic: **rensaar/rensaar-ui#50**, "Epic: Rensaar UI 2.0 on the Rensaar Web Design System"
- #43 Token pipeline and ownership
- #44 Restyle every existing component and add Storybook Foundations
- #45 App shell and navigation
- #46 Forms and inputs
- #47 Data display and charts
- #48 Layout-editor canvas chrome (design the cards first)
- #49 Marketing, auth and system pages; the 2.0.0 release; consumer-app migration

Use `gh api repos/rensaar/rensaar-ui/issues/<n>` (REST) to read them. Each has checklists, acceptance criteria and dependencies.

---

## 1. The inputs

**The approved design is in `~/Downloads/rensaar-web-design-system-v3.1.zip`.** Unzip it and read `BUNDLE-README.md`. It contains:

- **`README.md`, the brand book.** Read all of it before writing any code.
- **Tokens:** `tokens.json` (the source values) and `tokens.css` (compiled).
- **`components/bundle.css`.** The reference implementation of every recipe.
- **`components/<Name>/preview.html` + `README.md`.** The approved card for each component, and its guidelines.
- **`screenshots/<Name>_<light|dark>.jpg`.** What each card looks like.
- **`viewer.html`.** Renders any card in either theme at any width: serve the folder and open `viewer.html?card=Button&theme=dark&width=360`.
- **`fonts/` and `assets/brand-mark/`.** The font files and the sun mark SVGs.

In the **first PR of #43**, commit this bundle unchanged to `design/web-ds-v3.1/` as the frozen reference. It is the spec for every later PR, and the screenshots are the fidelity baseline. Never edit files under `design/`: a design change is a new reference version, approved by the owner.

## 2. What changes from 1.x — read this twice

1.x implemented the **print** Rensaar Design System and imported it through the `rensaar-design-system` plugin. **That is over.**

| 1.x (print system) | 2.0 (Rensaar Web Design System) |
| --- | --- |
| The plugin is the authority; `pnpm sync:design-system` imports it | **This repo owns the design system.** One DTCG token file here generates everything. |
| Square corners, `+` blueprint corner marks, duotone images | **Rounded corners** from the radius tokens (`radius-xs` 4 … `radius-3xl` 32, `full`). No corner marks, no duotone. |
| Barlow, Barlow Condensed, Barlow Semi Condensed | **Inter** (variable, with an optical-size axis) for everything, **JetBrains Mono** for code, Hind as the Devanagari fallback. No Barlow. |
| Steel accent #496b8c; flat, mostly shadowless | `color-brand` **#1f6db9** (steel hue lifted for the screen; the sun mark keeps #496b8c). Blue-tinted two-layer shadows, physical controls, glass. |
| Breakpoints 600 / 1024 | The same, `tablet:` 600 and `desktop:` 1024, plus `bp-wide` 1280. **Container queries** inside components. |

The current `CLAUDE.md`, `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, `README.md` and `docs/EXTENSIONS.md` still describe the print system. **Until #43 rewrites them, this brief overrides them wherever they conflict.** In particular:

- Ignore "no rounded corners".
- Ignore "invoke `/rensaar-design-system`" and "read the plugin's files".
- Ignore Barlow.
- Ignore the plugin sync.

Everything else in them still holds: Git discipline, secrets, never weakening a check, releasing steps, the Definition of Done, PR screenshots.

**Precedence:**
1. The brand book (`design/web-ds-v3.1/README.md`).
2. The tokens.
3. The card for the component (`preview.html` + `README.md`).
4. The GitHub issue.
5. This brief.
6. `docs/ARCHITECTURE.md` once rewritten.
7. Your own judgement.

When a card and the brand book disagree, stop and ask.

## 3. Non-negotiables

1. **No literal values outside the token source.**
   - No hex, rgb, hsl or oklch colours.
   - No px, rem or ms values.
   - No Tailwind arbitrary values (`-[…]`).
   - No inline `style` carrying a design value.

   This applies in `packages/ui`, Storybook stories (except layout scaffolding in stories, which also uses tokens) and the consuming apps. A missing value means you add a token in the source (semantic or component tier) in the same PR, with a `$description` saying where it is used.
2. **Three tiers.**
   - **Primitives:** `brand-*`, `neutral-*`, status ramps, the type ladder, `space-*`, `radius-*`, sizes, durations, easings.
   - **Semantic:** `color-*`, `shadow-*`, `control-*`, layout.
   - **Component:** `button-*`, `switch-*`, `dialog-width-*`, `glass-*`, …

   Components use semantic and component tokens only. Apps use semantic tokens only. Tailwind exposes no primitives.
3. **Fidelity.** Every component must match its card side by side, in both themes, at the card's widths and at 360, 768 and 1280 px (see §6).
4. **Accessible by construction.**
   - WCAG 2.2 AA in light and dark: text 4.5:1; focus ring, icons, chart series, checkbox and radio edges 3:1. One deliberate exception: text fields, selects and textareas rest on a soft `color-border-field` edge (about 1.7:1) and reach 3:1 or more on hover (`color-border-control`) and focus (`color-focus-ring`). Every such field carries a visible label.
   - Complete keyboard models (follow the WAI-ARIA APG pattern for each widget).
   - A visible focus ring everywhere: `color-focus-ring`, 2px outline at 2px offset. Fields use `shadow-focus`.
   - `prefers-reduced-motion`: movement becomes a fade, nothing lifts or presses.
   - `prefers-reduced-transparency`: glass becomes solid.
5. **Responsive by construction.**
   - Mobile first.
   - Page layout uses `tablet:` and `desktop:` only.
   - Components respond to their container (`@container` at 600 and 1024).
   - 44 px touch targets: controls grow to `control-lg` and field text to 16 px under `pointer: coarse`, and small controls get an invisible 44 px hit area.
6. **Current versions, checked.** Run `npm view <pkg> version` and read the current docs before adding or upgrading anything. If a tool's setup differs from the docs here, follow the tool and write an ADR.
7. **Never weaken a check.** No `eslint-disable`, `@ts-ignore` or skipped test to get green. If something can't be fixed cleanly, stop and report.
8. **Git.**
   - One branch per piece of work (`v2/tokens-pipeline`, `v2/restyle-actions`, …) and small conventional commits.
   - Open PRs with `gh api repos/rensaar/rensaar-ui/pulls` (REST; GraphQL may be unavailable).
   - Never push to `main`, merge a PR, publish, change GitHub settings or merge "Version packages" without asking first.
   - Never write a token or secret into a file.

## 4. The design in one page (details are in the brand book and cards)

- **Grounds and surfaces:** `color-bg`, `color-bg-subtle` (sidebar, table head, card footer), `color-bg-muted` (tracks, addons), `color-surface` (cards, inputs), `color-surface-raised` (popovers, secondary buttons), `color-surface-overlay` (menus, dialogs, toasts), `color-surface-thumb`. In dark, each level is lighter: #0e1217 → #161a1f → #1b2026 → #20252c → #252a31.
- **Inverse:** `color-bg-inverse` is for marketing bands (#172330 in dark). `color-surface-inverse` is a **true inversion in both themes** (ink in light, pale steel in dark), used for the inverse toast, tooltips and the bulk-action bar, with its own `color-text-on-inverse*` and `color-inverse-*` tokens.
- **State layers:** `color-state-hover` and `color-state-pressed` for ghost buttons, menu items, nav items and rows.
- **Primary button:**
  - Base: `border: 0`, `color-brand`, and a `linear-gradient(180deg, var(--color-sheen), transparent)` drawn to the **border box** with no repeat.
  - Shadow: `shadow-button-primary`, which is a lit 1px top edge, a **same-hue** 1px rim, a contact shadow and a soft blue glow. **No grey ring, no inner bottom shade, no border.**
  - Hover: `color-brand-hover` (one small step) and `shadow-button-primary-hover`.
  - Pressed: `color-brand-active`, no sheen, `shadow-button-pressed`, moves down `button-press-offset`.
  - Disabled: `color-bg-muted` with `color-text-disabled`, never opacity.
  - Loading: keeps its width, and the spinner uses the label colour.
- **Other buttons:**
  - Secondary: `color-surface-raised` with `shadow-button-secondary` (a ring, not a border).
  - Soft: tinted brand.
  - Ghost: state layer only.
  - Danger: same recipe as primary, using the danger tokens.
  - Danger-secondary: the secondary recipe with `color-danger` text.
  - Group: one object with hairline dividers.
- **Fields:** a soft `color-border-field` edge (about 1.7:1) lifted by `shadow-field-rest`; hover brings the edge to `color-border-control` (3:1), focus to `color-focus-ring` plus `shadow-focus`. Every field has a visible label — the soft edge is allowed only because of it. Add-ons take the same edge, and the whole group darkens together on hover. Checkboxes, radios and tracks keep the recessed `shadow-field` and a 3:1 edge. Placeholders use `color-text-placeholder`. Focus is a focus-ring edge plus `shadow-focus`; invalid focus uses `shadow-focus-danger`. Height 36 px (44 px on touch).
- **Choice controls:** checkbox and radio glyphs are masks in `color-text-on-brand`. The switch is 36×20 with `color-switch-track` / `-thumb` and `shadow-thumb`. The segmented thumb uses `color-surface-thumb` with concentric radius.
- **Depth:**
  - Six levels: `shadow-xs` (cards, with their hairline), `-sm`, `-md` (hover, popovers), `-lg` (menus, toasts), `-xl` (dialogs, sheets), `-2xl` (marketing media only).
  - Cards never stack a border and a big shadow.
  - In dark, the surfaces step lighter and the shadows carry a lit edge and rim.
- **Glass:**
  - Sticky bars: `color-surface-glass` + `blur(glass-blur) saturate(glass-saturate)` + `shadow-glass`.
  - Floating pills: `shadow-glass-float`.
  - Menus over imagery: the strong variant.
  - The marketing nav is transparent at the top and turns to glass after 8 px of scroll.
- **Motion:** `duration-instant` 50, `-fast` 100, `-base` 160, `-slow` 240, `-slower` 360, `-exit` 120, `-stagger` 30. Easings: `ease-standard`, `-enter`, `-exit`, `-spring` (small things only). Animate opacity and transform only.
- **Type:**
  - One ladder (`font-size-*` + `line-height-*`): 2xs 11 · xs 12 · sm 13 · **md 14** · lg 16 · xl 18 · 2xl 20 · 3xl 24.
  - Display: display-sm 32 … display-3xl 88, with light tracking because Inter's optical size already tightens it.
  - Headings: `heading-1` 28 / 26 / 24 by viewport.
  - `.rw-num`-style tabular numerals on every number. Indian grouping for ₹. Sentence case everywhere; no uppercase labels.
- **Sizes (xs–3xl):**

  | Kind | xs | sm | md | lg | xl | 2xl | 3xl |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | Controls | 24 | 28 | **36** | 44 | 52 | 60 | 68 |
  | Icons | 12 | 14 | **16** | 20 | 24 | 32 | 40 |
  | Avatars | 20 | 24 | **32** | 40 | 56 | 80 | 96 |
  | Radius | 4 | 6 | 8 | 12 | 16 | 24 | 32 |

  Radius also has `full`.
- **Charts:** series `color-chart-1…4`. Forecasts use `color-chart-5` and are drawn **outlined or dashed**. Area fills use the `color-chart-area` gradient. The plot fills its card (`chart-min-height`). Every chart has a data-table fallback.
- **Illustrations:**
  - Flat, front-view, 160×120, stroked at `illo-stroke`, coloured only with `color-illo-*`.
  - Used for first-run empty states, onboarding, success screens and marketing.
  - Not used for filtered "no results" states, which use the icon tile.
- **Icons:** Lucide, stroke `icon-stroke` (1.75), on `currentColor`.

## 5. How to work through the epic

Work **in issue order**: #43 → #44 → (#45, #46, #47 in parallel or in sequence) → #48 → #49. Respect each issue's "Depends on".

For every issue:

1. **Read** the issue, the brand book sections it touches, and every card it names (preview + README + both screenshots). Restate the scope as a plan in your session's task list. Ask about anything ambiguous before coding.
2. **Branch** from up-to-date `main`. Split large issues into one PR per component family (the issue says how).
3. **Build** with theme utilities only.
4. **Write the stories** for each component:
   - every variant and state, in both themes, at 360, 768 and 1280;
   - interaction tests (Storybook play functions);
   - unit tests;
   - axe checks with no violations and no disabled rules;
   - contrast checks.
5. **Docs:** autodocs plus usage, do/don't, and "what the consumer provides", taken from the card's README.
6. **Fidelity check** (§6).
7. **Changeset**, then a **PR** with screenshots as described in `CLAUDE.md` ("Screenshots in pull requests"). Comment on the issue with the PR link and tick the checklist items it completes.
8. **Get the PR reviewed by a separate agent** before you ask for a merge. Brief it with the card, the screenshots and the diff, and ask for a fidelity, accessibility and token-discipline review. Fix what it finds.

### Releases
2.0 ships through pre-releases on the `next` dist-tag (`2.0.0-next.N`) using changesets' pre mode, so 1.x users are not affected.

- **Ask first** before entering pre mode, before merging any "Version packages" PR, and before exiting pre mode for 2.0.0.
- Major version 2 means **Web Design System 2.0**. Record this in RELEASING.md and the ADR.

## 6. Fidelity protocol (required for every component PR)

1. Serve `design/web-ds-v3.1/` and the built Storybook.
2. With Playwright, capture each component's story `iframe.html` and the matching card in `viewer.html`, at the same width and theme, in light and dark, at 360, 768 and 1280, plus the card's native width.
3. Put them side by side in the PR description (before/after for restyles), and **look at every image yourself**.
4. Differences you may keep:
   - real data instead of sample text;
   - layout that is clearly the consumer's choice.

   Anything else (colour, radius, spacing, type, shadow, state) is a bug, unless the card itself is wrong. In that case raise it with the owner; don't silently diverge.
5. For pages (#45, #47, #49), rebuild the `DashboardPage`, `ProjectDetailPage`, `SettingsPage` and `LandingPage` cards as "Pages/…" stories from library components only, and compare them the same way.

## 7. Issue-specific guidance that isn't obvious

- **#43:** besides the pipeline, #43 owns the documentation rewrite in §8.
  - Convert the bundle's `tokens.json` (list format) into DTCG (`$value`, `$type`, `$description`). Keep every token name, and keep each usage note as `$description`. Express themes as one of:
    - a `light`/`dark` mode split;
    - `$extensions.mode`.

    Choose one in the ADR.
  - Generate:
    - `tokens.css`;
    - a Tailwind v4 `@theme` with semantic and component tokens only;
    - TS and JSON;
    - the artifact-format `tokens.json` and `tokens.css`, for republishing the design-system artifact by hand.
  - Fonts move into `@rensaar/tokens`.
  - The lint guard must also ship as a preset for apps.
  - Rewrite `CLAUDE.md` for the web system and remove every plugin reference. That includes the "invoke `/rensaar-design-system`" instruction and the plugin as the authority.
- **#44:**
  - `Tag` becomes `Badge`, with a deprecated alias for one minor version.
  - Remove `Blueprint` and `Duotone`.
  - Foundations pages are generated from the token source.
- **#45–#47:** Several components have cards (PageHeader, Topbar, Sheet, DataTable with the bulk bar, StatCard, Timeline, Chart). The rest follow the brand book's rules and the nearest card's recipe. Add a card to the design reference only via the owner.
- **#48:** No cards exist. **Design them first.**
  1. Build static HTML cards in the same format as `components/<Name>/preview.html`, using only the tokens, and render them with `viewer.html`.
  2. Put screenshots in a design-review PR.
  3. Wait for the owner's approval.
  4. Then build.
- **#49:**
  - Marketing blocks go in a `@rensaar/ui/marketing` subpath.
  - The placeholder logos, product render, figures and prices stay story-only.
  - Write `docs/MIGRATING-2.0.md` with a token mapping table, and a codemod if cheap.
  - The consumer-app PRs (rensaar/rensaar-ui-ref-impl-app, rensaar/solarlayout-groundmount) come after 2.0.0 is published. Each one:
    - upgrades to 2.0.0;
    - adopts the lint preset;
    - puts the container root on the app;
    - replaces removed components;
    - carries screenshots.

## 8. Documentation: every doc moves to the web system (part of #43, kept true in every later PR)

The docs are part of the product. Stale print-system rules in them will mislead every future session, so #43 is not done until they are rewritten. Later PRs keep them accurate. Do the rewrite in its own PR inside #43 (`v2/docs-and-adrs`), after the token pipeline PR, so the docs describe what actually exists.

**Rule for ADRs: never rewrite an accepted ADR's decision.**
- Set a superseded ADR's status to `Superseded by NNNN` (or `Amended by NNNN` when only part changes). Add one line at its top linking to the new ADR, and leave the rest as history.
- New ADRs follow the existing template (Status, Date, Context, Decision, Consequences).
- Add every ADR to ARCHITECTURE §15 "Decisions log".

### Existing ADRs

| ADR | Action |
| --- | --- |
| 0001 Architecture of Rensaar UI | **Amended by 0010.** The authority moves from the print system and plugin to this repo's token source. The rest (React, Tailwind v4, monorepo) stands. |
| 0002 TypeScript 6 | Review only. Keep unless the current TypeScript version changes the reasoning (check with `npm view`). |
| 0003 Tokens and theme build | **Superseded by 0011** (DTCG source and generation pipeline). |
| 0004 Storybook 11 | Review only. Amend if the Foundations pages or the fidelity tests need a different setup. |
| 0005 Component layout and build | Review only. Amend for the new `@rensaar/ui/marketing` subpath. |
| 0006 Downshift, DayPicker, date-fns | Keep: the libraries stay. Add a note that 2.0 restyles them to the web system. |
| 0007 Packaging and release | **Amended by 0012.** The major version now tracks the *Web* Design System, and 2.0 ships through `next` pre-releases. |
| 0008 Registry token in user `.npmrc` | Review only: unchanged. |
| 0009 Release App token | Review only: unchanged. |

### New ADRs (number them in this order; add later ones when their issue makes the decision)

| ADR | Decision |
| --- | --- |
| 0010 | rensaar-ui owns the Rensaar Web Design System. The print system and the plugin are out of scope; the design-system artifact is a generated mirror; changes go through PRs here. |
| 0011 | Token source in DTCG: three tiers; how themes are represented; the generators (CSS, Tailwind `@theme`, TS/JSON, artifact format); fonts shipped in `@rensaar/tokens`; `tokens:check`. |
| 0012 | Versioning and 2.0 pre-releases: major = Web Design System major; changesets pre mode `next`; how 1.x is maintained, or not, meanwhile. |
| 0013 | No-literal guards: the ESLint and Stylelint rules, the app preset, and what counts as a literal. |
| 0014 | Fidelity testing: Playwright captures of stories against `design/web-ds-v3.1` cards; where the images live (`pr-assets`); thresholds. |
| 0015+ | The chart library (#47), overlay and positioning (#45/#47), table engine (#47), canvas chrome approach (#48): each one when made. |

### Documents to rewrite or replace

| File | What changes |
| --- | --- |
| `CLAUDE.md` | **Rewrite.** The Web Design System is the authority and lives here (token source + `design/web-ds-v3.1` + `docs/brand-book.md`). Remove the "invoke `/rensaar-design-system`", "read the plugin's files" and "no rounded corners" rules. Reword the rule "control edges ≥ 3:1" to: checkbox, radio, switch, focus-ring and icon edges ≥ 3:1; text fields, selects and textareas rest on `color-border-field` (about 1.7:1) and reach ≥ 3:1 on hover and focus, and every one has a visible label. Record this exception in an ADR, and make the contrast tests check fields at hover and focus rather than at rest. The rules become: rounded corners from tokens; Inter and JetBrains Mono; three tiers; no literals (add a token by PR); container queries; touch targets; fidelity protocol; precedence. Keep: Git, secrets, never weakening a check, releasing, package access, PR screenshots. Update the Commands table (`pnpm tokens`, `tokens:check`, `check:contrast`, fidelity capture) and the Definition of Done. |
| `docs/ARCHITECTURE.md` | **Rewrite these sections:**<br>• §1 and §1.1: the authority and the brand rules, now the web system's.<br>• §2: decisions at a glance.<br>• §4.1: `@rensaar/tokens`, with fonts and generated outputs.<br>• §5: "Getting the design system into the repo" becomes "The token source and how it is generated".<br>• §6: the Tailwind mapping table (semantic and component only), fonts, guards.<br>• §7: responsive (container queries, `tablet:`/`desktop:`, touch).<br>• §8: the components catalogue, refreshed from the cards. §8.4 Extensions is replaced by "Adding a component or token".<br>• §9: testing, with fidelity tests added.<br>• §11.1: versioning.<br>• §12: documentation.<br>• §13: the ref app.<br>• §14: Definition of Done.<br>• §15: decisions log.<br>Remove every mention of the plugin, Barlow, blueprint marks, duotone and square corners. |
| `docs/CLAUDE_CODE_PROMPT.md` | The 1.x build prompt. Move it to `docs/archive/CLAUDE_CODE_PROMPT-1.x.md` with a "Superseded — historical" banner. Add this brief as `docs/V2-BUILD-BRIEF.md` and keep it current as issues close. |
| `docs/EXTENSIONS.md` | **Retire.** DescriptionList and PageFirst become ordinary components in the catalogue. Move the file to `docs/archive/` with a banner. "Something the design system doesn't have" is now a token or component PR plus, for new visuals, an owner-approved card. |
| `docs/RELEASING.md` | Update "Versions" (major = Web Design System) and add the pre-release steps for `next`, with their **Ask first** points. The rest stands. |
| `docs/PACKAGE-ACCESS.md` | Review: probably unchanged. |
| `README.md` | Rewrite the intro, install, Tailwind setup (the new preset and the `@container` root), and the fonts. Remove the plugin and the design-system import section. Link the brand book, Storybook and MIGRATING-2.0. |
| `CONTRIBUTING.md` | Replace "Updating the design system import" with "Changing or adding a token" and "Adding a component (with its card)". Update "Something the design system doesn't have". |
| `packages/tokens/README.md`, `packages/ui/README.md` | Rewrite for 2.0 (outputs, subpaths including `marketing`, the lint preset). |
| `scripts/README.md` | Remove the sync and source-check scripts; document `tokens`, `tokens:check`, `check:contrast`, the fidelity capture and the artifact export. |
| `packages/tokens/src/source/README.md` | Deleted with the folder. |
| **New** `docs/brand-book.md` | A mirror of `design/web-ds-v3.1/README.md`, kept in sync. A CI check makes sure every token it names exists. |
| **New** `docs/TOKENS.md` | How the source is organised, the three tiers, naming, how to add or change a token, and how the artifact is republished. |
| **New** `docs/MIGRATING-2.0.md` | Written in #49: removed and renamed components, prop changes, the token mapping table, Tailwind and lint preset changes. |
| `.github/workflows/ci.yml` (and `docs.yml`) | Remove `check:design-system-source`. Add `tokens:check`, the brand-book token check and the no-literal lint for stories. Keep `check:contrast` (rewritten). |
| `.claude/launch.json` | Review: update anything that points at the plugin or the old scripts. |
| `CHANGELOG.md` files | Don't edit; changesets write them. |

**Done means:**
- A repo-wide search for `plugin`, `rensaar-design-system`, `sync:design-system`, `Barlow`, `blueprint`, `duotone` and `square corner` finds nothing outside `docs/archive/`, `CHANGELOG.md` files and superseded ADRs.
- `pnpm format:check` passes on every doc.

## 9. Definition of done (per component)

- [ ] Matches its card in light and dark, at 360, 768 and 1280 (fidelity protocol done, images in the PR).
- [ ] Theme utilities only, and the no-literal lint passes with zero disables.
- [ ] Stories for every variant, state, theme and viewport. Interaction and unit tests pass. axe is clean. Contrast passes.
- [ ] Keyboard model complete, focus visible, reduced motion and reduced transparency handled, 44 px touch targets.
- [ ] Docs: autodocs, usage, do/don't, and what the consumer provides.
- [ ] Exported from the package entry and its own subpath. `pnpm check:package` passes.
- [ ] A changeset. Issue checklist ticked, and the PR linked.
- [ ] Reviewed by a separate agent, and its findings fixed.

## 10. When to stop and ask

- A card, the brand book and an issue disagree.
- A value you need isn't a token, and adding it would change the look of something already approved.
- A dependency choice that is hard to reverse (chart library, positioning or overlay library, table engine). Write an ADR with 2–3 options and a recommendation, then ask.
- Any "Ask first" step in RELEASING.md, any push to `main`, any merge, publish or settings change.

## 11. Start here

1. `git checkout main && git pull`, then `pnpm install`, and confirm `pnpm build && pnpm test && pnpm lint` pass on `main`.
2. Unzip the bundle and read `BUNDLE-README.md` and the brand book in full.
3. Read epic #50 and issue #43.
4. Reply with:
   - your plan for #43 (the PR breakdown, including the docs-and-ADRs PR from §8; the DTCG theme representation you propose; and the Tailwind mapping table from token to utility);
   - any questions.

   Then wait for a go-ahead before writing code.
