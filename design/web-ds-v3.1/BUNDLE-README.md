# Rensaar Web Design System v3.7 — reference bundle

The folder keeps its v3.1 name so open sessions and the build prompt still find it.

**v3.7 (15 Dec 2026):** the cards now match the v3.6 text.
- **Key caps:** one cap per key on every card (⇧ 0, ⌘ K, ⌘ ↵, ⌘ D, ↑ ↓), grouped in `.rw-kbds`. Esc and Space are capitalised. Topbar, Sidebar, Menu, Select, CommandPalette, ZoomControls, MultiSelect and the Dashboard, ProjectDetail and Settings pages are updated.
- **Zoom on phones:** in, out, fit, in that order.
- **Layer rows on touch:** your 6 px gap (`space-1-5`) and no right padding are adopted, in the CSS and the LayerPanel README.
- **Narrow-width fixes found by checking every card at 360 px:**
  - the data table toolbar and the bulk-action bar wrap;
  - the stepper shows only the current step's label on phones;
  - card headers wrap, and grid items can shrink (`min-width: 0`), which stopped the dashboard overflowing at 360;
  - the empty-state pair stacks;
  - the record-list and sheet phone frames fit.
- **Fixed-width specimens:** the marketing section cards, Cover, Responsive and Motion are still drawn at desktop width. LandingPage shows the marketing sections responsive.
- No token changes.

**v3.6 (15 Dec 2026):** the owner's answers to the v3.4–v3.5 build review, item by item in `REVIEW-ANSWERS-v3.6.md`. Every card that disagreed with its README now matches what was built. New tokens: `color-selection-tag`, `color-selection-tag-text`, `chart-line-weight`, `chart-outline-weight`. New CSS: the "v3.6" section of `components/bundle.css`. Brand book: a "Keyboard shortcuts" section, canvas touch sizes, and the selection tag colours. Width screenshots for all 22 affected cards were re-shot and checked to be exactly 360, 768 and 1280 px wide.

**v3.5 (15 Dec 2026):** the second batch of cards, approved by the owner on 15 Dec 2026. Build notes are in `REVIEW-ANSWERS-v3.5.md`.
- New cards: **Forms** MultiSelect (mouse and touch layouts), Slider, OtpInput, InlineEdit, StickySaveBar · **Navigation** CommandPalette, WorkspaceSwitcher · **Feedback** NotificationCentre · **Data display** FilterBuilder (with saved views), Accordion, Tree, HoverCard.
- New tokens: size `target-compact`, `tag-height`, `slider-track`, `slider-thumb`, `otp-cell-width`, `otp-cell-height`; layout `command-palette-width`, `notifications-width`, `workspace-menu-width`, `save-bar-width`. No colour changes.
- New reference CSS: the v3.5 section of `components/bundle.css`, including `.rw-hit` (an invisible `target-compact` / `target-touch` hit area for small controls).
- Brand book: the Roadmap and the "Hit areas" rule updated.
- Screenshots for every new card, plus `screenshots/widths/` at 360, 768 and 1280 in both themes.

**v3.4 (15 Dec 2026):** the Canvas cards, approved by the owner on 15 Dec 2026.
- New cards, group **Canvas**: CanvasToolbar, ZoomControls, LayerPanel, CanvasLegend (legend, scale bar, north arrow), Inspector (single and multiple selection), SplitPane, JobProgress (running, done, failed), StatusBar. New page: **EditorPage**, the layout editor at 1280, 768 and 360.
- New tokens: `color-canvas`, `color-canvas-grid`, `color-selection`, `color-selection-fill`; layout `canvas-panel-width`, `canvas-inspector-width`, `canvas-statusbar-height`, `splitter-size`, `scale-bar-segment`, `canvas-line-weight`. The token checks cover selection on every ground and on the canvas.
- New reference CSS: the Canvas section of `components/bundle.css` (`.rw-canvas`, `.rw-chrome`, `.rw-toolbar`/`.rw-tool`, `.rw-zoom`, `.rw-canvas-legend`, `.rw-scalebar`, `.rw-north`, `.rw-panel`, `.rw-layer`, `.rw-inspector`, `.rw-split`/`.rw-splitter`, `.rw-job`, `.rw-statusbar`, `.rw-editor`).
- Brand book: new section "Canvas surfaces"; the Roadmap lists what is drawn and the order of the rest.
- Fixes from your review of v3.3: the BrandMark README now says `font-weight-display` (620); focus-ring scoping on inverse surfaces and bands moved to their children (`> *`), so a focusable toast keeps the page's ring; the StatCard README now matches the CSS (two across on phones and tablets, four from 1280).
- `screenshots/widths/<Name>_<360|768|1280>_<light|dark>.jpg` for every new card and the EditorPage. `viewer.html` lists the new cards. Answers to your four points and the build notes are in `REVIEW-ANSWERS-v3.4.md`.

**v3.3 (15 Dec 2026):** the owner's answers to the rensaar-ui build review. Item-by-item decisions are in `REVIEW-ANSWERS-v3.3.md`. In short: contrast fixes so every 3:1 token passes on all six grounds; focus-ring tokens for inverse surfaces and bands; no sheen on the dark primary hover; dark field edge raised to about 1.7:1; the light-steel sun mark on dark grounds everywhere; a typeable date field; a close button on mobile sheets; an "Accessibility rules" section in the brand book; four component tokens for values that were hand-written. All screenshots re-shot.

**v3.2 (15 Dec 2026), on top of the approved v3.1:**
- Scrollbars: new tokens `color-scrollbar-thumb`, `color-scrollbar-thumb-hover`, `scrollbar-size`, `scrollbar-thumb-inset`; the theme root sets `color-scheme` (light/dark); a "Scrollbars" rule in the brand book (Glass section) and in `bundle.css`.
- Brand mark card: tokens only. New lockup recipe `rw-lockup` / `rw-lockup--inverse` (mark + product name; inverse on `color-bg-inverse` with `color-text-inverse`).
- `viewer.html`: the theme control is a Light / Dark segmented switch.
- Softer field edges: text fields, selects, textareas and add-ons rest on the new `color-border-field` (about 1.7:1) with the new `shadow-field-rest` lift; hover goes to `color-border-control` (3:1), focus to the focus ring. Checkboxes, radios and tracks are unchanged. The accessibility rule is reworded to match (brand book "Principles" and "Fields"). All screenshots re-shot.

Approved 15 Dec 2026. Exported from the Claude design-system artifact "Rensaar Web Design System" (owner: Arun Patra) for the rensaar-ui 2.0 build (epic rensaar/rensaar-ui#50).

| Path | What |
| --- | --- |
| `README.md` | **The brand book.** Rules for colour, type, sizes, layout and responsive design, depth, glass, motion, icons, illustration, marketing and writing. Read it first. |
| `tokens.json` | Every token, in the artifact's list format (`{name, value: {light, dark}, usage}`), grouped by family. This is the input to convert to DTCG in #43. |
| `tokens.css` | The same tokens compiled to CSS custom properties, type classes and `@font-face`. |
| `components/bundle.css` | The reference stylesheet (`rw-` classes). It is a spec, not code to copy: rebuild each recipe with theme utilities. |
| `components/<Name>/preview.html` | The approved card: the exact markup, states and composition to match. |
| `components/<Name>/README.md` | That card's guidelines: what the consumer provides, rules, do and don't. |
| `components/Cover/preview.html` | The system's cover (not a component). |
| `fonts/` | Inter (variable, `wght` + `opsz`, latin and latin-ext, normal and italic), JetBrains Mono 400/600, Hind 400/500/600. All SIL OFL; licences in `assets/Fonts/`. |
| `assets/brand-mark/` | The sun mark SVGs. Cards refer to them as `/_blob/<id>`; `viewer.html` maps the ids to these files. |
| `screenshots/<Name>_<light|dark>.jpg` | How each approved card renders, for side-by-side fidelity checks. Pages are 1280 px wide, other cards about 760 px. |
| `viewer.html` | Renders any card in either theme at any width. Serve the folder (`npx serve .`) and open `viewer.html?card=Button&theme=dark&width=360`. |
| `artifact-index.json` | The artifact's index (title, asset records), for reference only. |

Placeholders — **do not ship**: the "Logo 1–6" marks, the sketched product render in Hero/LandingPage, and the marketing figures and prices.
