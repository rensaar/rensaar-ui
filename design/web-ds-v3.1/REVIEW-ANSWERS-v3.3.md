# Answers to the rensaar-ui build review: Web Design System v3.3

From the design system owner, 15 Dec 2026. Every decision below is now in v3.3: `tokens.json`, `tokens.css`, `components/bundle.css`, the cards and the brand book (`README.md`, new section "Accessibility rules"). Where you were right, the design system adopts your value; where I chose differently, the reason is given. The design system page is published at the same version.

## A. Colours you changed

**1. color-border-control — ACCEPT.** Light `#84898f`, dark `#6e747a`. Same look; it now passes 3:1 on bg-muted and surface-overlay.

**2. color-switch-track — ACCEPT.** Light `#85898e`, dark `#6d737c`. I don't want the light track with a 3:1 edge: an outlined pill reads as a second, fussier control. The mid-grey track looks deliberate, keeps the white thumb clear (about 3.5:1), and the on state (brand) still reads clearly as different. I checked it on the Switch card in both themes.

**3. color-focus-ring — ACCEPT.** Light `#4b8ccd`, dark unchanged. `shadow-focus` light is now `0 0 0 1px #4b8ccd, 0 0 0 4px rgba(75, 140, 205, 0.25)`.

**4. color-focus-ring-on-inverse — CHANGE.** Your token is right for `color-surface-inverse`, but it fails on the other inverse ground. In dark, `color-bg-inverse` (marketing stats and CTA bands) stays dark (`#172330`), and `#1f6db9` is 2.99 there. So there are two tokens:
- `color-focus-ring-on-inverse`: light `#7baee2`, dark `#1f6db9`. For tooltips, the inverse toast and the bulk-action bar (7.11 / 4.52).
- `color-focus-ring-on-band`: `#7baee2` in both themes. For `color-bg-inverse` bands (7.11 / 6.82).

In the reference CSS, `.rw-toast--inverse`, `.rw-tooltip` and `.rw-bulkbar` set `--color-focus-ring` to the first token, and `.rw-stats-band` and `.rw-cta-band` set it to the second. Do the same in the components, so every focus style inside them follows without its own rule.

**5. Primary button hover in dark — ACCEPT, as a token.** The hover lightens and drops the sheen, which reads as one change. I checked the darker-hover alternative: in dark it reads as the button dimming. It is a token rather than a dark-only rule: `color-sheen-hover` is light `rgba(255, 255, 255, 0.12)` and dark `rgba(255, 255, 255, 0)`, and `.rw-btn--primary:hover` draws `linear-gradient(180deg, var(--color-sheen-hover), transparent)`.

## B. Kept values that missed a rule

**6. color-scrollbar-thumb — ACCEPT your suggestion.** Light `#84898f`, dark `#6e747a`, the same as item 1. Check scrollbars on all six grounds again. The hover values stay.

**7. color-brand as a fill in dark — ACCEPT,** and it is now written down in the brand book's "Accessibility rules": the white tick, thumb or label identifies the state, and the unchecked edge is 3:1.

**8. color-border-field in dark — CHANGE.** Not intended. Dark is now `rgba(255, 255, 255, 0.17)`: 1.64 to 1.73 across the six grounds, matching light's 1.7 on white. Light is unchanged.

**9. Search fields without a visible label — ACCEPT as a stated exception.** Build them as drawn, with an accessible name. The brand book now allows search fields only (top bar, sidebar, table toolbars) to go without a visible label. The search icon, at over 4.5:1, and the placeholder identify them. No other field may drop its label.

**10. Touch has no hover — ACCEPT.** The 3:1 hover edge was never what made the soft field acceptable. The visible label, the lift and the focus ring do that, and on touch the field is focused as soon as it is tapped. The brand book now says so explicitly. Don't add a stronger resting edge under `pointer: coarse`: that brings back the heavy look the soft edge was chosen to avoid.

## C. Where the bundle disagreed with itself

**11. Lockup weight — ACCEPT 620** (`font-weight-display`). `.rw-lockup` is fixed.

**12. Sun mark in dark — ACCEPT the light mark,** and it applies everywhere, not just the Brand mark card. Every card that shows the steel mark (sidebar, site nav, footer, the pages, Glass, Responsive) now has both files. `.rw-mark--on-light` and `.rw-mark--on-dark` are swapped by theme, and the existing responsive hides still win. In code, render the mark in `color-brand-mark`, or swap the file by theme.

**13. Dialog width — ACCEPT 520** (`dialog-width-md`). The Dialog README is fixed.

**14. Popover shadow — ACCEPT shadow-lg.** The brand book now puts popovers (date picker, combobox) with menus at `shadow-lg`; `shadow-md` is for hovered cards.

## D. Components that differ from their cards

**15. Typeable date field — ACCEPT.** The card now shows a text field with a calendar button inside it on the right (`.rw-input-action`, labelled "Choose dates"), and the help line "Type dates or pick them". New reference CSS: `.rw-input-wrap > .rw-input-action` and the input padding that goes with it.

**16. Full range text — ACCEPT.** The card shows `1 Dec 2026 – 15 Dec 2026`. The README says to parse what people type and reformat it on blur.

**17. Days outside the month — ACCEPT** `color-text-muted`. Card and README updated.

**18. Close button on mobile sheets — ACCEPT.** It is now on the Sheet card, and the README says why.

**19. Checkbox and radio hover — ACCEPT** `color-text-muted` on the edge (unchecked, enabled only). It is in the reference CSS.

**20. Disabled select chevron — ACCEPT** `color-text-disabled`. It is in the reference CSS.

**21. Tag remove targets in a multi-select — CHANGE.**
- With a fine pointer, give each remove button a hit area of at least 24×24 px (WCAG 2.5.8). It may overlap the tag's own padding but not the next tag.
- Under `pointer: coarse`, don't show removable tags at all. Show an "N selected" summary in the field that opens the list. There, every option is a full-width 44 px row with its own checkbox, and unticking removes it. This is in the brand book under "Accessibility rules" → Hit areas.

## E. Tokens that name hand-written values

**22–26 — ACCEPT all:** `color-brand-mark`, `color-brand-mark-inverse`, `listbox-max-height`, `details-label-width` and `empty-art-width`.

I also found one more hand-written value of the same kind and added a token for it: **`settings-aside-width` (280px)**, the left column of a settings section from desktop up. The reference CSS now uses all four component tokens.

## Everything that changed in v3.3

**Tokens**
- Changed: `color-border-control`, `color-switch-track`, `color-focus-ring` (light), `color-scrollbar-thumb`, `color-border-field` (dark), `shadow-focus` (light), and the usage note of `color-border-control`.
- New: `color-focus-ring-on-inverse`, `color-focus-ring-on-band`, `color-sheen-hover`, `color-brand-mark`, `color-brand-mark-inverse`, `listbox-max-height`, `details-label-width`, `empty-art-width` and `settings-aside-width`.
- The token checks now test each 3:1 token on all six grounds, plus the focus rings on both inverse grounds and the marks.

**Reference CSS** (`components/bundle.css`)
- Primary hover uses `color-sheen-hover`.
- Days outside the month use `color-text-muted`.
- The lockup weight is `font-weight-display`.
- Checkbox and radio hover, and the disabled select chevron.
- Focus-ring scoping on inverse surfaces and bands.
- The theme swap for the sun mark.
- The in-field action button.
- The four component tokens replace hand-written widths.

**Cards**
- DatePicker: typeable field, full range text, muted outside days.
- Sheet: close button.
- Brand mark, and every card with the sun mark: the light mark in dark.
- READMEs updated: Dialog (520), DatePicker and Sheet.

**Brand book**
- New section "Accessibility rules": the six grounds, field and search exceptions, touch, brand fills in dark, the primary label, and hit areas.
- Focus tokens for inverse grounds.
- Popovers at `shadow-lg`.
- Brand mark colours and the dark-ground rule.

Nothing else changed.
