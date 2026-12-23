The Rensaar Web Design System is for software and the web: the SolarLayout, BESS and SubstationLayout apps, their dashboards, settings and auth screens, and Rensaar's marketing site. It keeps the company's steel-blue hue and sun mark, and otherwise follows the calm, precise look of premium product UI: white surfaces, crisp hairlines, blue-tinted layered depth, rounded corners, one sans-serif and generous space.

Decks, documents, letterheads, invoices, stationery and other print or presentation work use the separate **Rensaar Design System** (the blueprint style). Don't mix them: no blueprint corner marks, duotone photos or Barlow in a web surface; no rounded cards or Inter in a deck. Rules written for the print system — such as "no rounded corners" — do not apply here.

**This design system is the single source of truth for `@rensaar/ui`.** The library implements it and never defines it: nothing is built into the library that isn't drawn here first. Design changes are made here, in a versioned release of this artifact, and handed to the library as a build prompt that names the version. The rensaar-ui repository keeps a pinned copy of each version it builds from and generates its token file (W3C design-token format), CSS variables, Tailwind theme and Storybook Foundations from that copy; it never edits tokens on its own. The owner of the design system is Arun Patra; changes need his approval.

`tokens.json` carries the full version (`"version": "3.11"`) so an import can check it, and each semantic colour that equals a ramp step names that step in `ref` (per theme). Colours not on a ramp, such as the dark elevation steps and translucent borders, have no `ref`.

`@rensaar/ui` 2.x is the React implementation.

## Principles

- **Content first.** Quiet chrome, neutral surfaces, one accent; colour only where it means something.
- **One primary action per view.** Everything else is secondary, soft or ghost.
- **Precise, not decorative.** Numbers line up, units are always shown, nothing is ornamental in the app.
- **Physical, not flat.** Things you press are raised, with a lit top edge, and sink when pressed; things you type into are recessed. Depth comes from light, never from thick borders.
- **Light comes from above, and it is blue.** Shadows are tinted with the brand's dark steel, gradients fade from white at the top, glows are brand blue with a warm sun note.
- **Responsive by construction.** Every screen is designed mobile first and reflows.
- **Accessible by default.** WCAG AA text contrast in both themes; a visible focus ring on everything focusable.

## Tokens: three tiers, one rule

1. **Primitives** — raw scales: `brand-*`, `neutral-*`, `success-*`, `warning-*`, `danger-*` (50–950, OKLCH), plus `space-*`, `radius-*`, the type ladder, sizes, durations and easings.
2. **Semantic** — what a value is for: `color-bg`, `color-text-muted`, `color-border-control`, `color-brand`, `color-state-hover`, `shadow-md`, `duration-base`, `control-md`, `page-margin-tablet`… Apps and `@rensaar/ui` use these.
3. **Component** — fixed measurements of one component: `button-padding-md`, `field-gap`, `switch-width`, `menu-item-height`, `dialog-width-md`, `glass-blur`… Only that component uses them.

**The rule: no literal values outside the token file.** No hex, rgb, px or ms values and no arbitrary Tailwind values (`-[…]`) in component or app code, and no primitive (`brand-600`) where a semantic token exists. In consuming apps, Tailwind exposes only semantic utilities and lint fails anything else. If a value is missing, add a semantic or component token in rensaar-ui (a normal pull request) and use it.

## Colour

Two themes, light first; set `data-theme="dark"` on `<html>`.

- **Grounds and elevation:** `color-bg` content area · `color-bg-subtle` sidebar, table headers, card footers · `color-bg-muted` tracks, addons · `color-surface` cards and inputs · `color-surface-raised` popovers, secondary buttons · `color-surface-overlay` menus, dialogs, toasts · `color-surface-thumb` the selected segment. In dark each step is visibly lighter than the one below (#0e1217 → #161a1f → #20252c → #252a31), because dark interfaces show elevation with lightness, not shadow.
- **Inverse:** `color-bg-inverse` for marketing bands (a deep steel #172330 in dark, lighter than the page so the band still reads) with `color-text-inverse` (+ `-muted`), `color-brand-text-inverse`, `color-inverse-ring`, `-band-hover`, `-band-divider`. `color-surface-inverse` is a true inversion in both themes — dark ink in light, pale steel in dark — for the inverse toast, tooltips and the bulk-action bar, with `color-text-on-inverse` (+ `-muted`), `color-brand-text-on-inverse`, `color-inverse-hover` and `color-inverse-divider`.
- **Two inverse families, never mixed.** `color-bg-inverse` (bands, the auth panel) is dark in both themes, so everything on it uses the fixed `*-inverse` and `*-on-inverse` band colours: `color-text-inverse`, `color-brand-text-inverse`, `color-focus-ring-on-band`, `color-inverse-ring`, the `color-glow-*-on-inverse` glows and the `color-pattern-*-on-inverse` patterns. `color-surface-inverse` (toasts, tooltips, the bulk bar, the save bar) flips with the theme, so everything on it uses the `color-*-on-inverse` set that flips with it: `color-text-on-inverse`, `color-brand-text-on-inverse`, `color-focus-ring-on-inverse`, `color-inverse-hover`, `color-inverse-divider`. Page colours (`color-text`, `color-pattern`, `color-glow-brand`, `color-surface`…) never go inside either; components nested inside (a key cap, a ghost button) take that surface's colours.
- **One edge per surface.** A surface with an elevation shadow (cards, tables, menus, popovers, dialogs, toasts, palettes) takes its border colour from `color-border-elevated` (hover: `color-border-elevated-strong`): the normal border in light, transparent in dark, because in dark the `shadow-*` ring is the edge. A surface without a border relies on that ring alone. Never add a `color-border` border on top of an elevation shadow. A surface with no shadow keeps `color-border` in both themes (a flat card, the docked sidebar); one that gains a shadow when it floats (the sidebar as a navigation sheet, `.rw-sidebar--sheet`) switches to `color-border-elevated` with it. Single-side borders (a drawer's left edge) follow the same rule. Brand borders (the featured price card, UpgradePrompt) are accents and stay.
- **Controls:** `color-switch-track`, `color-switch-thumb`; `color-surface-raised-1` is the level-3 surface in dark.
- **Text:** `color-text` · `color-text-strong` headings and figures · `color-text-muted` meta and help · `color-text-placeholder` placeholders only · `color-text-disabled` disabled only. Readable text passes 4.5:1 on every ground in both themes; placeholder and disabled text are exempt.
- **Borders:** `color-border` hairlines · `color-border-strong` emphasis · `color-border-field` text fields at rest (soft, about 1.7:1) · `color-border-control` checkboxes, radios and every field on hover (3:1). Buttons and pills have no border: they use ring shadows.
- **State layers:** `color-state-hover` and `color-state-pressed` (ink or white at 5–10%) for ghost buttons, menu items, nav items and rows.
- **Brand:** `color-brand` #1f6db9 is Rensaar's steel hue lifted in chroma so it reads as interactive. It is used for the primary button, selected states, links (`color-brand-text`), the first chart series — nowhere else. Hover is one small step (`color-brand-hover`), pressed `color-brand-active`. `color-brand-subtle` / `-border` tint selection, soft buttons, info alerts and brand badges.
- **Status:** `color-success`, `color-warning`, `color-danger` with `-subtle`, `-border` and `-text`; `color-warning-solid` amber for bars and dots (text on it: `color-text-on-warning`); `color-danger-solid` for destructive buttons. Always with a word or icon.
- **Focus:** `color-focus-ring`; on tooltips, the inverse toast and the bulk-action bar use `color-focus-ring-on-inverse`, on marketing bands `color-focus-ring-on-band` (components set this for their children); fields show a 1px edge plus a 3px halo (`shadow-focus`, `shadow-focus-danger` when invalid).
- **Gradient stops:** `color-sheen` (filled buttons), `color-glow-brand` / `-teal` / `-sun` (hero and inverse bands), `color-chart-area` (sparklines and area charts).
- **Avatars:** `color-avatar-1…5` with `-text`, picked by a hash of the person's id, so initials aren't all blue.
- **Charts:** `color-chart-1…4` (brand, teal, amber, violet), `color-chart-5` slate for forecasts — drawn outlined or dashed, never as solid bars beside actuals. All pass 3:1 on white.
- **Illustration:** `color-illo-line`, `-fill`, `-fill-2`, `-accent`, `-sun`; `color-pattern` (on page backgrounds); `color-pattern-line-on-inverse` and `color-pattern-dot-on-inverse` (on inverse bands, the same in both themes).

## Gradients

Gradients are light, not decoration. Allowed: the top-down sheen on filled buttons, feature icon tiles and progress bars (`color-sheen` → transparent); fading area fills under lines (`color-chart-area` → transparent); the hero "dawn" backdrop (three soft radial glows: brand at the top centre, teal top-right, sun top-left); the brand glow at the top of inverse bands and the CTA band; the featured pricing card (brand-subtle → surface). Never on text, tables, inputs, app cards, the sidebar or anything a person reads.

## Type

**Inter** (variable, weight and optical-size axes) for everything, **JetBrains Mono** for code, Hind as the Devanagari fallback. Display sizes automatically take Inter's Display cut through optical sizing, so tracking stays light — the optical size already tightens it. Barlow is not used on the web.

- **One ladder** (`font-size-*` with matching `line-height-*`): 2xs 11 · xs 12 · sm 13 · **md 14** · lg 16 · xl 18 · 2xl 20 · 3xl 24, then `display-sm` 32 · `display-md` 40 · `display-lg` 48 · `display-xl` 60 · `display-2xl` 72 · `display-3xl` 88. Weights `font-weight-regular` 400, `-medium` 500, `-semibold` 600, `-display` 620.
- **App:** `heading-1` 28 (26 tablet, 24 mobile), `heading-2` 22, `heading-3` 18 card and dialog titles, `heading-4` 16. `text-md` 14 is the default; `text-sm` 13 help and meta; `text-xs` 12 captions; `field-label`; `table-head`; `section-label` 12 medium sentence case for sidebar and menu groups (no uppercase labels).
- **Marketing:** hero `display-2xl` (desktop) → `display-xl` (tablet) → `display-lg` (mobile); `display-3xl` only for a one-line hero; section titles `display-md` (`display-sm` on mobile); `eyebrow`; `lead` 20 at most 56ch (`measure-lead`).
- **Figures:** `.rw-num` (tabular numerals) on every number; right-align in tables; stat cards at `figure-xl` 28 (24 on mobile). Indian grouping: `₹ 4,82,500`.
- Sentence case everywhere.

## Sizes

One `xs`–`3xl` scale per kind: controls 24 · 28 · **36** · 44 · 52 · 60 · 68; icons 12 · 14 · **16** · 20 · 24 · 32 · 40; avatars 20 · 24 · **32** · 40 · 56 · 80 · 96; radius 4 · 6 · 8 · 12 · 16 · 24 · 32 · full; shadows `xs`–`2xl`; text as above. Dense tables use sm, screens md, touch and auth lg, marketing xl–2xl.

## Layout and responsive design

- **Prose width:** long text and single-column forms stop at `container-prose` (680 px), as a `max-width`. Don't use `ch` units.
- **Viewports:** mobile below `bp-tablet` (600px; 4 columns; 16px gutter and margin), tablet from 600 (8; 20 / 24), desktop from `bp-desktop` (1024; 12; 24 / 32), `bp-wide` (1280) for four stat cards across. `.rw-cols` lays out on the 4/8/12 grid. App content stops at `container-app` (1200), forms and long text at `container-prose` (680), body lines at `measure-body` (68ch).
- **Mobile first, container-aware:** put `.rw-root` on the element that holds the app; components respond to its width with `@container rw (min-width: 600px | 1024px)` — in Tailwind, `tablet:` / `desktop:` and matching `@container` variants. No other breakpoints.
- **What changes:** sidebar pinned from desktop, a 280px sheet below it; top bar shows the breadcrumb from tablet; titles step 24 → 26 → 28; stats 2 → 2 → 4 up; main/side columns stack until desktop; forms one column on mobile; the main table becomes a Record list on mobile; dialogs become bottom sheets (with safe-area padding); drawers go full width; the marketing nav folds into a menu button below desktop.
- **Touch:** under `pointer: coarse` controls step up to 44px (`target-touch`), field text to 16px, and small controls (pills, segments, checkboxes, small buttons) get an invisible 44px hit area.

## Depth

Shadows are two layers — a tight contact shadow and a soft ambient one — tinted with dark steel, never grey. In dark they add a 1px lit top edge, because shadows vanish on dark grounds.

- **Levels:** `shadow-xs` cards at rest (with their hairline) · `shadow-sm` raised panels · `shadow-md` hovered interactive cards · `shadow-lg` menus, popovers (date picker, combobox), toasts, a scrolled sticky header · `shadow-xl` dialogs, drawers, sheets · `shadow-2xl` marketing screenshots only. Cards don't double up: border + `shadow-xs`, and real elevation only for things that float. In dark each level also takes a lighter surface and a stronger lit edge and rim.
- **Buttons:** `shadow-button-primary` — a lit 1px top edge, a same-hue 1px rim (`brand-700`; a lit rim in dark), a contact shadow and a soft blue glow, over the `color-sheen` gradient. No grey ring, no border, no inner bottom shade. Hover grows the glow (`-hover`); pressed drops 1px with `shadow-button-pressed`. Secondary buttons, pills and groups use `shadow-button-secondary` (a crisp ring plus a whisper of lift). Danger uses `shadow-button-danger`.
- **Recessed and lifted:** checkboxes, radios and tracks sit in a slight well (`shadow-field`); text fields, selects and add-ons sit on a faint lift (`shadow-field-rest`) under their soft edge; thumbs use `shadow-thumb`; tinted shapes (avatars, icon tiles) keep their edge with `shadow-ring-subtle`.

## Glass

For things that float over moving or visual content. `.rw-glass` (sticky bars): `color-surface-glass` + blur(`glass-blur`) + saturate(`glass-saturate`) + `shadow-glass` (an inner hairline). `.rw-glass-float` (floating canvas toolbars) adds `shadow-glass-float` with a lit top edge. `.rw-glass-strong` for menus over imagery. The marketing nav is a full-width bar: transparent at the top of the page (as on LandingPage), and `.rw-glass` after 8px of scroll (as on the SiteNav card). Never on cards, dialogs, sidebars or static content. Solid fallbacks apply without `backdrop-filter` and under `prefers-reduced-transparency`.

**Scrollbars.** Every scrolling region (tables, code, panels, menus) gets a thin scrollbar on a transparent track: thumb `color-scrollbar-thumb` (3:1 against its surface in both themes), `color-scrollbar-thumb-hover` on hover, `scrollbar-size` wide, fully rounded, inset by `scrollbar-thumb-inset`. Use the standard `scrollbar-width`/`scrollbar-color` properties with `::-webkit-scrollbar` as the Safari fallback, at zero specificity so a component can still hide its own (tabs). The theme root sets `color-scheme` so anything left native, including the page's own scrollbar and form pickers, follows light or dark.

## Motion

`duration-instant` 50 press · `duration-fast` 100 hover · `duration-base` 160 menus, popovers, tooltips, switches · `duration-slow` 240 dialogs, drawers, toasts · `duration-slower` 360 mobile sheets and marketing reveals · `duration-exit` 120 anything leaving · `duration-stagger` 30 between revealed items. Easing: `ease-standard`, `ease-enter`, `ease-exit`, and a gentle `ease-spring` for small things only. Ready-made: `rw-anim-menu`, `-dialog`, `-toast`, `-fade`, `-reveal`. Animate opacity and transform only; under `prefers-reduced-motion` movement becomes a fade and nothing lifts or presses. **Hero settle:** the only decorative motion is the Hero's dawn backdrop. With `motion="settle"` (the default; `"still"` is the alternative), its three glows glide once into place when the page loads, by `transform` only, with `ease-drift`, over one library setting, `duration-hero-settle` (5 s by default, configurable from 0 to 5 s and capped there; teal and sun take 0.875 and 0.9375 of it), from offsets of `hero-drift-x` / `-y` / `-scale`. It ends inside 5 s, so it needs no pause control (WCAG 2.2.2). It never loops or replays on scroll, and it doesn't run under reduced motion. Auth pages, inverse bands and app screens stay still.

## Iconography

Lucide, inline SVG, stroke `icon-stroke` (1.75), on `currentColor`: 16px in buttons, inputs and navigation; 14px in small buttons; 20px in alerts, empty states and feature tiles. Navigation and menu icons are muted. Icon-only buttons always have an `aria-label` and a Tooltip.

## Graphics and illustration

- **Spot illustrations:** flat front-view line-and-fill drawings of panel rows, boundaries, inverters, cable routes, batteries and outcomes; 160 × 120, `illo-stroke` 1.5px, coloured only by the `color-illo-*` roles. For first-run empty states, onboarding, success screens and marketing features. Not for filtered "no results" states, tables, forms or navigation.
- **Patterns:** `rw-pattern-dots` (in `color-pattern-dot`), `rw-pattern-grid` (in `color-pattern`), `rw-glow` and `rw-hero-backdrop`, faded with `rw-fade-mask`. They go behind marketing heroes and big empty states only, and patterns are always optional. The Hero takes `pattern` none (default), `dots` or `grid` through `.rw-hero-pattern`, which keeps the pattern out of the text column and fades it from the top: dots or lines frame the headline from about 1050 px wide and never sit under text. Inverse bands (CtaBand, StatsBand) also default to no pattern; they may take `.rw-band-pattern--grid` or `--dots` in the inverse pattern colours. **At most one patterned surface per page, the hero and bands counted together.** Auth pages use the glow only.
- **Product imagery:** real product screens (or precise vector renders of them) in a browser frame with `shadow-2xl`, a lit top edge and a slight 8° tilt. No stock photos, people, abstract 3D renders or emoji.

## Canvas surfaces

The layout editor is the one screen where the product's drawing, not the interface, is the subject. The chrome stays out of its way.

- **Canvas:** `color-canvas`, one step below the page, with a `color-canvas-grid` dot grid every `space-5`. The site is drawn in `color-surface`, so it reads as the object. Plan colours come from the chart and status tokens — tables `color-chart-1`, inverters `color-chart-4`, AC cable `color-chart-3` dashed, DC `color-chart-2`, roads `color-border-strong`, exclusion zones hatched `color-danger-subtle` with a `color-danger-border` edge — and the legend and layer swatches use the same ones.
- **Selection:** `color-selection` outline, 7 px square handles in `color-surface` with a `color-selection` edge, `color-selection-fill` inside and a name tag in `color-selection-tag` with `color-selection-tag-text` (4.5:1 in both themes). The marquee is the same. Hover outlines use `color-selection` at a hairline.
- **Chrome floats** on `.rw-chrome` (strong glass, `shadow-glass-float`, `radius-md`): tools top left, legend, north arrow and scale bottom left, zoom bottom right. Panels dock: layers left at `canvas-panel-width`, inspector right at `canvas-inspector-width`, status bar below at `canvas-statusbar-height`.
- **Below desktop** the panels become sheets. On phones the tools become a bottom row with the drawing tools behind one flyout, and the inspector peeks from the bottom.
- **Shortcuts are first-class:** every tool and zoom action has a key, shown in its tooltip and in its accessible name.
- **Touch sizes in the canvas chrome** follow the general rule: under `pointer: coarse`, layer lock and hide buttons are `target-touch`, and the status bar grows to `target-touch` so its toggles do too. No exception.

## Maps over imagery

SolarLayout ground-mount shows a site on satellite imagery: the Map cards, SiteImportPage (the review of an import) and SitePage (the confirmed site). MapLibre GL JS draws the map. Every look here is a MapLibre fill, line (with dashes), circle or symbol, and every value comes from a token read with `getComputedStyle` at run time.

- **One map palette, the same in both themes.** Imagery ignores the theme, so the `color-map-*` colours do too. Only the chrome and the plain ground (`color-map-ground`, which matches `color-canvas`) follow it.
- **Casing, not luck.** Every line, edge, point and marker sits on `color-map-casing`, `map-casing-width` wider on each side. Labels are white with a casing halo.
  - The map colours are light tints (200–400 steps of the ramps), so on dark ground the colour reaches 3:1 and on pale ground the casing does.
  - MapStates gives the figure for every colour on trees, soil, sand and the plain ground in both themes.
- **Never colour alone.** A shape's **use** is its line and fill:
  - plot: solid edge, tint;
  - obstacle: solid edge, hatch, type marker;
  - not marked: dashed;
  - left out: dotted.
  Problems and changes add a **marker**: a glyph on a disc, with a white ring and a casing rim. The list and the details say every state in words.
- **Plan colours keep their meanings.**
  - The map uses no chart colour and no `color-border-strong`.
  - Obstacles are neutral and hatched with a type marker, never the danger hatch of a canvas exclusion zone.
  - Warning and danger appear on the map only as markers (discs), never as plain lines, so they can't be read as cables.
  - When phase 7 draws tables, inverters, cables and roads over imagery, they get their own casings, and the site's shapes switch to their edge-only look underneath.
- **Thousands of shapes:**
  - one source, filters and feature-state, never an element per shape;
  - below `map-detail-zoom`, unmarked edges become hairlines with no casing;
  - labels thin out by collision, plots first.
- **Imagery is optional.** Shapes draw first on the plain ground. A failure says so and offers Try again. Plain is always a choice.
- **The attribution is always visible** while imagery is on, word for word: "Powered by Esri · Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community". On phones it runs full width.
- **The map is one tab stop;** the shapes list is the full way in by keyboard and screen reader (SiteImportPage).
- **MapLibre's own controls are off.** Zoom, north, scale, legend and attribution are the canvas chrome, made **opaque** on a map (`color-surface-overlay`, no glass), with focus rings drawn inset on the chrome. The map's own focus is drawn inside its edge in the map's colours, a selection ring over a casing ring.
- **Words belong to the app; defaults belong here.** Site components take every word through a `labels` prop, as whole sentences with named slots in ICU MessageFormat; their default English is in SiteWords. What stops a confirmation, and the shapes behind each blocker or notice, come from the app (`readiness`); components never work them out.
- **Areas on maps and in their panels:** hectares from 0.1 ha, with 1 decimal from 1 ha (18.6 ha) and 2 below (0.45 ha). Below 0.1 ha, square metres in whole numbers (300 m²), and 1 decimal below 1 m² (0.6 m²). Lengths in metres up to 9,999 m (1,742 m), then kilometres with 2 decimals (12.40 km). Always the number, a space, then the unit.
- **The plain ground stands on its own:** at overview zoom its unmarked edges use `color-map-overview-plain`, which follows the theme and passes 3:1.
- **Fixes happen on the map and in the details together.** Closing a gap previews the line; keeping part of a loop shows both parts; choosing another match uses a pick mode with a status chip. Each fix is a repair that can be undone (ResolveOnMap, JoinPoints).

## Marketing surfaces

The same tokens at a larger scale: `SiteNav`, `Hero` (announcement pill, `display-2xl` headline, `lead`, two `rw-btn--xl` CTAs, the product), `LogoStrip` (monochrome customer logos at 70% opacity, with permission), `FeatureGrid` (3 or 6), an inverse `StatsBand` with dividers, `Pricing` (three plans, one featured), a `CtaBand` and a `SiteFooter`. Sections use `space-16` / `space-20` / `space-24` vertical padding by viewport, alternate `color-bg` and `color-bg-subtle`, and have one inverse band. See the LandingPage card. **Placeholders — do not ship:** its figures, prices, "Logo 1–6" marks and the sketched product render must be replaced with real, sourced content.

## Sign-in with Clerk

The apps use Clerk for sign-in, sign-up and organizations. The look of Clerk is owned here, so no app styles Clerk on its own, and the UI library still depends on nothing from Clerk.

- **What the library exports, with no Clerk dependency:** the `AuthShell` layout (`.rw-auth`, see SignInPage), and `clerkAppearance`, a plain object of strings from its own entry point, `@rensaar/ui/clerk`. Nothing in `@rensaar/ui` imports from Clerk.
- **What the apps do:** keep owning their Clerk SDK and its version, as today; pass `appearance={clerkAppearance}` to `ClerkProvider`; put `<SignIn />` or `<SignUp />` inside `<AuthShell>`. Nothing else — no app-level Clerk colours or CSS. Type safety comes from the app: passing the object to `ClerkProvider` checks it against that app's Clerk types, so a renamed Clerk key fails the app's build. The library keeps a snapshot test of the object's keys.
- **Variables read the tokens** (written here with the design system's names; in code use the library's own variable names, such as `--rw-color-brand`), so light and dark follow `data-theme` with no second theme:
  `colorPrimary` `var(--color-brand)` · `colorPrimaryForeground` `var(--color-text-on-brand)` · `colorBackground` `var(--color-bg)` · `colorForeground` `var(--color-text-strong)` · `colorMutedForeground` `var(--color-text-muted)` · `colorMuted` `var(--color-bg-muted)` · `colorNeutral` `var(--color-text)` · `colorBorder` `var(--color-border-field)` · `colorInput` `var(--color-surface)` · `colorInputForeground` `var(--color-text-strong)` · `colorRing` `var(--color-focus-ring)` · `colorDanger` `var(--color-danger)` · `colorSuccess` `var(--color-success)` · `colorWarning` `var(--color-warning-solid)` · `colorModalBackdrop` `var(--color-scrim)` · `borderRadius` `var(--radius-sm)` · `fontFamily` / `fontFamilyButtons` `var(--font-sans)` · `fontFamilyMono` `var(--font-mono)`. Font sizes and spacing come from the type and space tokens through `fontSize` and `spacing`.
- **Elements take the library's own styling** where variables can't reach the recipe: the primary button gets the Button primary/lg utilities (sheen, rim, press), social buttons Button secondary/lg, inputs Input lg, labels Label, field errors the field-error style, the code boxes OtpInput, and the divider `.rw-auth-or`'s look. Set `cssLayerName: 'clerk'` so these win over Clerk's own styles. Clerk's card chrome is removed (no card background, border, shadow or padding) because the shell is the page.
- **Clerk's header stays,** styled as the page `h1` and lede, with our words through `localization`. Clerk changes steps by itself (email, code, choose a workspace, errors) and knows where the code went, so the shell has no title of its own and there is no step bar.
- **Options:** `socialButtonsVariant: 'blockButton'`, `socialButtonsPlacement: 'top'`, no `logoImageUrl`. **Copy** goes through Clerk's `localization` prop, in the company voice.
- **Methods** are whatever the Clerk instance enables. The target app, SolarLayout Groundmount: sign-in and sign-up by email code, plus Google (to be switched on in its instance; Microsoft may follow); first and last name required at sign-up; no passwords; organizations on, every user in one, the first created automatically; Clerk branding off.
- **Workspaces are Clerk organizations in the apps,** but the WorkspaceSwitcher is a pure component: the app passes it data and callbacks from Clerk's organization hooks.
- **If the library ever needs Clerk's code** (its components or hooks), that goes in a separate add-on package with Clerk as a peer dependency — not in `@rensaar/ui`. Not needed today.
- **Checks:** Clerk's colour handling needs `color-mix()` and relative colours (recent browsers). Test in both themes and at 360 px against the SignInPage, SignUpPage and VerifyCodePage cards.

## Keyboard shortcuts

- **Caps:** one `.rw-kbd` per key. A chord's caps sit side by side (⌘ E); a sequence's caps sit side by side in a `.rw-kbds` group whose accessible name says "then" ("G then S").
- **Platforms:** on macOS show ⌘ ⌥ ⇧ ⌃ ↵ ⌫. On Windows and Linux show the words Ctrl, Alt, Shift, Enter and Backspace (Ctrl E, Ctrl Shift Z); ⌘ maps to Ctrl, ⌥ to Alt. Letters are capitals; arrows stay as arrows; Esc and Space are words everywhere.
- Never show a shortcut that doesn't work on the person's platform.

## Accessibility rules

Checked in both themes against all six grounds: `color-bg`, `-bg-subtle`, `-bg-muted`, `-surface`, `-surface-raised` and `-surface-overlay`.

- **Text** 4.5:1. **Focus ring, icons, chart series, checkbox and radio edges, the switch track (`color-switch-track`) and scrollbar thumbs** 3:1.
- **Text fields, selects and textareas: a deliberate exception.** They rest on the soft `color-border-field` (about 1.7:1 in both themes) with `shadow-field-rest`, reach 3:1 on hover (`color-border-control`) and focus (`color-focus-ring`), and always carry a visible label. On touch there is no hover: the label, the lift and the focus ring carry the field, and that is accepted.
- **Search fields** (top bar, sidebar, table toolbars) may go without a visible label: the search icon (`color-text-muted`, over 4.5:1) and placeholder identify them, and they carry an accessible name ("Search projects"). No other field may drop its label.
- **Brand fills in dark.** `color-brand` as the fill of a checked checkbox, an on switch or a selected segment is under 3:1 on raised and overlay grounds in dark. Accepted: the white tick, thumb or label identifies the state, and the unchecked edge is 3:1.
- **Primary button label.** In dark the hover has no sheen (`color-sheen-hover` is transparent), so the white label stays at 4.5:1 or more across the button.
- **Hit areas.** 24×24 px or more with a fine pointer; 44 px (`target-touch`) under `pointer: coarse`. Where 44 px would overlap a neighbour — the remove button on a chosen tag in a multi-select — a touch layout replaces the tags with an "N selected" summary that opens the list, where every option is a full-width 44 px row with its own checkbox. In code, `.rw-hit` gives any small control that invisible area (`target-compact`, or `target-touch` under `pointer: coarse`).

## Brand mark

A solid steel disc, shared with the print system. Use the Brand mark assets — `sun-mark-steel.svg` on light grounds, `sun-mark-steel-light.svg` on dark — beside the product name in Inter at `font-weight-display` (`.rw-lockup`). Colours: `color-brand-mark` (steel in light, light steel in dark) and `color-brand-mark-inverse` on inverse bands. In code, render the steel file on light grounds and the light-steel file on dark grounds; never the steel mark on a dark page. The mark keeps the print steel (#496b8c); `color-brand` is brighter because it is interaction, not identity.

## Writing

Follow the Rensaar voice guide: sentence case, plain words, verbs on buttons ("Export layout"), units on every number ("50.04 MWp"), dates as `15 Dec 2026`, errors that say how to fix them.

## Using this system

- Load `project/tokens.css` (every variable, the type classes, the fonts) then `project/components/bundle.css` (the `rw-` classes). Put `.rw-root` on the app's outer element. Copy markup from the cards.
- In React, use `@rensaar/ui` 2.x; its components read the same tokens.
- Pages (Dashboard, Project detail, Settings, Landing) show full screens; the Responsive card shows one screen at all three viewports.

## Roadmap

Drawn in v3.4 (group **Canvas**, page **EditorPage**): the layout editor's tool palette, zoom, layer panel, legend with scale bar and north arrow, inspector, split panes, job progress and status bar.

Drawn in v3.5: MultiSelect (with its touch layout), CommandPalette, NotificationCentre, WorkspaceSwitcher, Slider, OtpInput, FilterBuilder with saved views, InlineEdit, StickySaveBar, Accordion, Tree and HoverCard.

Drawn in v3.8: SignInPage, SignUpPage, VerifyCodePage (all rendered by Clerk inside our shell), NotFoundPage (404), ServerErrorPage (500), OnboardingChecklist, LineChart (with area and reference line), StackedBarChart, DonutChart and ChartHint.

Drawn in v3.10: NoAccessPage, OfflinePage, ConnectionBanner, UpgradePrompt and KeyboardShortcuts, completing the 2.x list.

Drawn in v3.12, for parts the library already had: AccountMenu, ThemeSwitch, NumberInput, Banner, SkipLink, GroupError and ChartStates; the error toast, the shortened breadcrumb, cursor pagination (First / Next), the file drop state and SiteNav's minimal variant. Removed: numbered pagination, and `Nav` (use SiteNav, minimal variant).

v3.13 restores the marketing glows, patterns and button sheen that v3.11–v3.12 lost on this page: gradients are written in `components/bundle.css` again (built from colour tokens), and fine-grained values moved from `component` to a new `effect` family so each family stays within this page's 60-token limit.

v3.55 is the version for the simpler site screens, after Arun's review (D-48). rensaar-ui takes this one.

- MapGuide: 1 row on a wide map when the text and its buttons fit, up to `container-app` wide; Cancel is secondary, and no button in a guide is ghost. On a narrow map the close button stays on the first row.
- TextField: the accepted mark sits inside the box, at its right end; `duration-accept` is 1 s.
- CanvasLegend: opens and closes on wide canvases too, with a chevron.
- The review bar's Back is a soft icon button with a tooltip that says where it goes.
- The sheet grabber is 40 × 5 px in `color-border-control`, 3:1 or more in both themes.

v3.54 follows the review of the simpler site screens (D-45).

- A MapGuide that holds the buttons of a step in progress has no close button; one that only informs, or offers Undo or Add another, keeps it. "Show what to do next" is withdrawn.
- A docked guide holds 4 buttons: Cancel, Remove last corner, Finish area and the place button, which keeps its spot.
- TextField: a value used as it is typed shows a check mark for a moment once it is accepted (`.rw-accepted`, new token `duration-accept`).

v3.53 puts a step's buttons in its MapGuide (a message and its buttons are in 1 place), after Arun's test of the built screens.

- The guide moves to the bottom when the shape would be under it.
- On a narrow touch map it docks at the bottom, with its main button always in the same spot.
- It has a busy state.
- MapDrawActions is withdrawn.

v3.52 adds guidance while people draw on a map.

- **MapGuide:** 1 opaque message under the map's top row that says what to do now. It catches the eye when it appears or changes (also with reduced motion), can be closed, and shows problems.
- **MapDraw:** how a shape being drawn looks, including the next segment in the new `map-dash-preview` and what the next click places at the new `map-preview-opacity`. A point with a ground circle, and MapDrawActions beside the drawing or docked on touch.
- **Alert and Banner:** a Button is never underlined, a link in the text is.
- **FileUpload:** "or drag and drop" only where there is a mouse.
- **MapStates, ImportSummary, ShapeList and SiteWords:** an obstacle's height no longer blocks the confirmation, so `no-height` is withdrawn.

v3.51 answers 3 questions from the apps.

- **RecordList:** row actions, a 3-dot button at the end of the record that opens the same Menu as the table (44 px on touch), with selection, and a tap anywhere else opening the item (rensaar-ui#113).
- **SettingsPage:** on a page of several sections that save on their own, a section's Discard and Save appear only while it has unsaved changes.
- **Stepper:** on a phone, the current label goes on its own line; a locked step has a dashed circle (rensaar-ui#111).

v3.50 draws the map's **Map layers** button one way: a ToolButton in a chrome of one, 44 px in all and level with the tools bar, with no key. The map cards and the ToolButton card now agree, and the ToolButton card's keys are the site map's own.

v3.49 draws the 4 parts that @rensaar/ui makes public as cards of their own: ToolButton (with ToolHint), CheckboxMark and RemoveButton.

- ToolHint gains a placement on each side.
- CheckboxMark is a drawn `span`, not an `input`. MultiSelect and Tree now use it.
- A checked or mixed Checkbox that is disabled shows its tick in `color-text-disabled` (it was white on grey).
- The Checkbox card allows a hidden label in a row's select column.
- On touch, a chip's × moves `space-2` from the chip's edit button.
- A chip's × no longer takes the edit button's padding and height, and buttons in a chip draw their focus ring inside it.

v3.48 adds `confirmImport.close` ("Close") to SiteWords, matching @rensaar/ui 3.5.1 (rensaar-ui#95).

v3.47 adds `confirm.leftOut` (rensaar-ui#92, Q26), the left-out sentence on its own for the confirm dialog, and shows the dialog's order on the ImportSummary card.

v3.46 adds the `removed` notice to ImportSummary (rensaar-ui#89, Q55): plots and obstacles of the current site that confirming removes, first in Good to know, with Show on the map. SiteWords adds `summary.notice.removed`, its action and `confirm.removed`.

v3.45 splits `fix.other.loopInAHole` into 2 wordings (Q51): with the loop limit, and `fix.other.loopInAHole.noArea` for a hole whose edge encloses no area, which has no limit.

v3.44 corrects the Viewer: its head is `color-surface` (v3.43 named a token that does not exist), full screen is asked for on the document so tooltips, menus and KeyboardShortcuts still show, and KeyboardShortcuts may open over it.

v3.43 adds the Viewer (rensaar-ui#83): a full-window, modal surface that shows 1 thing large, with a header that can hide, Back to close and no scrim. KeyboardShortcuts gains a Viewer group, and the Dialog card points to it. No token changed.

v3.42: the ShapeDetails head shows kind and size for every shape, marked or not, and no longer repeats "not marked" (new `details.head` and `details.kind.*`).

v3.41 answers the rensaar-ui findings at 3.40.

- Matches by distance (Q39): new `fix.proposedMatch.bodyDistance` and `fix.choosingMatch.bodyDistance`, and the distance goes where the percentage goes.
- `fix.other.loopInAHole` always takes the import's loop limit (Q51).
- A disabled mark gets its reason (`details.markOff.*`).
- Zoom to selection keeps a wider margin than Fit the site.
- SiteWords lists the Changes view, legend, review bar, SiteSummary and SiteRevisions keys.
- The SiteSummary card drops the sentence about designs.

v3.40 maps the API's own code `land-file-too-large-unpacked` to `fileProblem.tooLargeUnpacked`; the app no longer tells the two too-large cases apart by the file's size.

v3.39 rewrites `fix.other.tooFewCorners` for Q53 (corners on 1 line) and adds `fileProblem.tooLargeUnpacked`, `.hasEntities` and `.wrongPositions`, with a map from the API's land-file rejections to the keys.

v3.38 drops the sentence about designs from `confirmImport.revisionNote`: designs reach the product in phase 7, and product text describes only what the product does now. It comes back when Detailed Design ships.

v3.37 adds the PR 4 words and the FileUpload danger state.

- SiteWords adds the confirm-import dialog, the no-site page, the upload help and the land-file problems (cannot be read, no shapes found, too large), in Rensaar Voice V1.
- SiteWords rewrites `fix.other.holeCannotBeCut` and `fix.other.loopInAHole` to cover every case in Q50.
- FileUpload gains `.is-invalid` (a file of another type dragged over the zone) and the rejected state (a danger alert under the zone).

v3.36 answers rensaar-ui#74 and #75.

- The SiteWords card gives the words' ownership and form, with every default.
- ImportSummary takes `readiness` (blockers and notices, with out-of-date standing alone) and no longer shows overlaps.
- ShapeList gains To resolve and the narrower filters.
- ShapeDetails gains `other` defects with a reason.
- MapStates gains lines in several parts.

v3.35 corrects three cards: shared areas follow the map units (0.40 ha); the phone fit has no fill target; in MultiSelect, Space is text once letters are typed.

v3.34 answers the third round from the library.

- Fitting on narrow maps ignores the small bottom chrome, and north shows there only when the map is turned.
- The imagery notice can be dismissed and never moves the map.
- Map units for area and length.
- Plot and obstacle records on the site page.
- Words for the narrower filters.
- The prose width is `container-prose`.
- MultiSelect highlights the first match.

v3.33 answers the second round of questions from the library (rensaar-ui#70).

- Fit the site keeps shapes clear of the chrome.
- Toasts and the bulk bar have fixed places.
- The zoom group is a column under 600 px of map width.
- The sheet grabber is a button.
- New token: `map-marker-glyph-stroke`.
- Status markers sit on the highest vertex.
- Selected points are solid discs, and list glyphs for points follow the map.
- Legend marker swatches are drawn whole.
- New words: a no-map state, nothing selected, empty filters, and the scale button's name.
- One term for closing a boundary: "Close with a straight line".
- Obstacles on the site page can be selected.
- KeyboardShortcuts gains a Site map group.
- The invented "above the table" flag and the 26 m figure are removed.

v3.32 answers the library's questions on rensaar-ui#69.

- Map chrome is opaque, and its focus rings are inset.
- The map's focus is drawn inside its edge in the map's colours.
- Overview edges on the plain ground use `color-map-overview-plain`.
- The legend folds by the map's own width.
- One Fit the site control (F), and a zoom menu of scales.
- Map tools (Pan, Select area) sit top left at every width.
- Status-marker placement for obstacles; a missing height is marked To check.
- Phone: a More menu with Discard, and three sheet stops.
- New tokens: `map-symbol-spacing`, `map-label-padding`, `map-overview-dot-radius`, `sheet-peek-height`.

v3.31 completes the site import review and adds the site page (rensaar-ui#68, review comment).

- New cards: JoinPoints, ResolveOnMap, SiteSummary, SitePage and SitePageSizes.
- ShapeDetails gains the width field, the rule that changing an obstacle's type clears facts that no longer apply, and the file's area on its own row.
- ImportSummary gains overlapping plots (for information) and the list of what the file holds but the map doesn't show.

v3.30 adds maps over satellite imagery (rensaar-ui#68).

- Rules: the Maps over imagery section.
- 21 `color-map-*` tokens, and 16 map size and effect tokens.
- Cards: Map, MapStates, MapChrome, MapImagery, MapOverview, MapSelection, MapChanges, ShapeList, ShapeDetails and ImportSummary.
- The review screen: SiteImportPage, and SiteImportSizes at 768 and 360 px.

v3.29 sets sidebar items (`.rw-nav-section`) `space-1` apart instead of 1px, so the current item's ring and drop shadow no longer merge with a hovered neighbour. The Hero notes now say `.rw-hero-pattern` takes no `rw-fade-mask`.

v3.28 replaces v3.27's endless drift with a one-time settle: the hero glows glide into place in under 5 s after load, then hold. `motion` is `settle` (default) or `still`, and there is no pause control. The three `duration-hero-drift-*` tokens became one, `duration-hero-settle` (5000ms). It is the default and the ceiling of a library setting for 0–5 s.

v3.27 gives the Hero two options. `motion`: `drift` (default, the dawn glows move slowly) or `still`. `pattern`: none (default), `dots` or `grid`, kept out of the text column. New tokens: `duration-hero-drift-brand`, `-teal`, `-sun`, `ease-drift`, `hero-drift-x`, `-y`, `-scale`, `color-pattern-dot` and `color-focus-ring-on-glow`. `color-pattern` is now translucent in light, so the pattern no longer fades into the glow. The rule is now one patterned surface per page.

v3.25–v3.26 correct the band contrast notes: the worst point is the brand glow's peak at the band's top edge under a crossing of two grid lines; measured on the rendered band in Chromium at 2x, text-inverse-muted is 4.66 (dark) and focus-ring-on-band 3.39. No visual change.

v3.24 settles the last three surfaces under "One edge per surface": the drawer's left border becomes `color-border-elevated`; the sidebar used as a navigation sheet takes `.rw-sidebar--sheet` (shadow plus elevated border) while the docked sidebar keeps `color-border`; a flat card, with no shadow, keeps `color-border` in both themes.

v3.23 removes the unused `opacity-band-pattern` token.

v3.22 finishes v3.21: the dark `shadow-xs` to `shadow-xl` drew their top highlight inside the surface (`inset 0 1px 0`), which, once the border became transparent, sat 1 px below the ring and read as a double line at the top. The highlight now sits on the ring (`0 -1px 0 0`), so the top edge is one slightly brighter line.

v3.21 removes the doubled edge in dark: surfaces with both a 1 px border and an elevation shadow showed the border and the shadow's 1 px ring side by side (about 2 px). They now take `color-border-elevated`, transparent in dark, and the smallest shadow's dark ring rises from 5% to 8% white so cards and tables keep the same edge strength as table dividers. Light is unchanged.

v3.20 softens the pressed state in dark: the inner top shadow of `shadow-button-pressed` (primary, danger) goes from 45% to 22% black and of `shadow-button-secondary-pressed` from 40% to 20%, both over 3 px, so a pressed button reads as recessed instead of growing a dark top line. Light is unchanged.

v3.19 is an audit of the same mistake elsewhere: the band and auth-panel glows used the page glows, which differ by theme, so light-theme bands glowed weaker (and warmer) than dark ones; they now use fixed `color-glow-*-on-inverse` colours. Key caps in any tooltip and ghost buttons in the inverse toast now take the inverse surface's colours. The usage notes on `color-text-inverse`, `-muted` and the page glows now say which surface they belong to.

v3.18 fixes the CtaBand pattern, which reused the light-background `color-pattern` and so looked strong in light and invisible in dark: inverse bands now default to no pattern, and may take `grid` or `dots` in two new colours (`color-pattern-line-on-inverse` 6% white, `color-pattern-dot-on-inverse` 10% white) that read the same in both themes. `opacity-band-pattern` was deprecated here and removed in v3.23 (nothing used it).

v3.14 gives the auth brand panel (SignIn, SignUp, VerifyCode, from 1024 px) the band glow, the product statement in `display-sm` and three product points with icon tiles. No grid, pattern or drawing.

v3.15 (for `@rensaar/ui` 2.1, issue #52) adds opt-in states only, so 2.0 screens don't change: TableColumns (resize, choose and pin columns), MultiSelectStates (create a value, a limit, server search), CommandPaletteStates (waiting for a server), TimelineGrouped (day headings) and FormSection (FormSection and FormRow). New token: `table-col-min-width`.

v3.16 is a fix: every description list keeps `space-3` between a label and its value, so a long label wraps in its own column instead of running into the value (also the compact lists in Inspector and HoverCard).

v3.17 answers issue #57: SiteNav's side padding moves to `.rw-site-nav`, so its content lines up with sections, hero and footer; the combobox highlights the first enabled match while typing, so Enter chooses it; below 600 px the BulkBar keeps the count and clear button on the first row and always puts the actions on a second row.

New components start as a card here first.
