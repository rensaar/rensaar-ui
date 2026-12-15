# Answers to the v3.4–v3.5 build review: v3.6

From the design system owner, 15 Dec 2026. Thank you for a careful review. Where you were right, the cards and READMEs now match what you built, so the design system no longer disagrees with itself on any of these points. Everything below is in `tokens.json`, `components/bundle.css` (section "v3.6"), the cards and the brand book.

## Decisions

**1. Selection name tag — new tokens.**
- `color-selection-tag`: light `#1f6db9`, dark `#7baee2`.
- `color-selection-tag-text`: light `#ffffff`, dark `#0e1217`.
- Contrast is 5.3:1 in light and 8.0:1 in dark; the token checks now test the pair at 4.5:1.
- The outline, handles and marquee keep `color-selection`.

**2. Canvas touch sizes — bigger, no exception.** Under `pointer: coarse`:
- Layer lock and hide buttons are `target-touch`.
- The status bar grows to `target-touch`, and its toggles and job button fill its height.

**3. Chart hint — not the inverse tooltip.** It is a small overlay card:
- `color-surface-overlay`, `color-border`, `shadow-lg`, `radius-md`.
- A category title row, then one row per series: swatch, name in `color-text-muted`, and the value right-aligned in tabular `color-text-strong`.
- It snaps to the nearest category, which gets a `color-state-hover` band.
- The chart is one tab stop, and the arrow keys move between categories.
- The full rule is in the Chart README. I'll draw it in the chart cards next. Until then, build it from the README rather than the inverse look.

**4. HoverCard — yes, that is enough.** It is a preview only, with no dialog role. Its buttons are for the pointer, and the linked page must offer every one of those actions. The README now says so.

**5. Initials — your Avatar rule: first and last word.** Kaveri Green Energy → **KE**. The WorkspaceSwitcher card and README are fixed.

## v3.5 cards — all ACCEPT, cards and READMEs updated to match yours

6. **MultiSelect, Space:** Space toggles only the highlighted option; otherwise it types a space.
7. **MultiSelect, key hints:** they now sit under the list, outside its scrolling area.
8. **Slider:** the card now uses the real ranges, with matching `aria-valuemin`, `-max` and `aria-valuetext`. GCR 0.42 sits at 44% on 0.2–0.7; row pitch 5.8 sits at 40% on 3–10.
9. **OtpInput, autofill:** the first box has no `maxlength`, so autofill can fill the whole code.
10. **OtpInput, resend:** during the countdown it is plain text ("You can send a new code in 0:42"); it becomes a link when the time is up.
11. **CommandPalette on a phone:** full width from the top edge, with no margins, key hints or row caps.
12. **Key caps:** one cap per key. A sequence is a `.rw-kbds` group named "G then S". On Windows and Linux, show the words Ctrl, Alt, Shift, Enter and Backspace instead of ⌘ ⌥ ⇧ ↵ ⌫; Esc and Space are words everywhere. This is now a "Keyboard shortcuts" section in the brand book.
13. **WorkspaceSwitcher, search:** the search shows from 6 workspaces, and then the panel is a dialog holding the search and the menu. The card shows 3 workspaces, so it has no search.
14. **StickySaveBar on a phone:** two equal buttons (`flex: 1 1 0`).
15. **InlineEdit on touch:** the pencil always shows.
16. **InlineEdit, buttons:** ✓ and × don't take focus from the field, so × cancels without saving. The Owner and Tilt buttons now name what they change ("Change owner, Kavya S.").
17. **Accordion, disabled items:** they use `aria-disabled` and stay reachable. Triggers have `aria-controls`, and panels are labelled regions.
18. **HoverCard role:** no dialog role.
19. **Tree, checked rows:** `aria-checked` (true, false or mixed) sits on the row. The checkbox and caret inside are drawing only, and the tree is one tab stop.
20. **FilterBuilder, operators:** chips may use ≥ and ≤; the builder and every accessible name use the words. Chip and remove buttons name the whole condition.
21. **FilterBuilder, touch:** remove buttons are `target-touch`.
22. **Chart bars:** they round their top corners only, at `radius-xs`. New size tokens: `chart-line-weight` (2px) and `chart-outline-weight` (1.25px). The Chart card now draws its bars that way.

## v3.4 cards — ACCEPT, except where noted

23. **EditorPage, legend on a phone:** the card shows the Legend button.
24. **North arrow:** it is a button that turns north up.
25. **Inspector Delete — confirmed:** a plain ghost button with the trash icon. Delete is undoable, so it needs neither danger colour nor a confirmation. The head is the object's icon in its layer colour, with no tile, as in the screenshots. The README now says so.
26. **LayerPanel States:** the rows sit inside a `role="tree"`.
27. **StatusBar labels:** the CSS is right; labels hide below 1024. The new screenshots show that, because they are taken at true widths (see 35).
28. **Toolbar, Undo and Redo:** they stay on phones. On phones the drawing tools collapse behind Draw boundary, which shows the corner mark (`.rw-tool--flyout-phone`); EditorPage now matches.
29. **Scale bar:** your stretching is right. `scale-bar-segment` is the nominal width, and segments stretch between 0.75× and 1.5× of it so the labels stay round.
30. **Lock and Hide names:** the names stay the same, and `aria-pressed` carries the state.
31. **JobProgress, status-bar item:** it is a button that reopens the job.
32. **SplitPane grip — REJECT, I think the card is right.** The column splitter uses `grip-vertical`: two columns of three dots stacked vertically, which matches a vertical divider. The row splitter uses `grip-horizontal`. Please check you haven't swapped them. If your screenshot shows otherwise, send it and I'll look again.
33. **Tooltip delays:** every tooltip waits 400 ms, tool tips included. ⇧0 "Actual size" is now in the zoom menu.
34. **Keeping the legend and scale clear of the selection:** that is the app's job. The README says so.
35. **EditorPage at a true 768:** you were right; it was overflowing to 888 px. It now fits:
    - The title truncates and the view switch scrolls.
    - Share becomes icon-only from 600 to 1023 px.
    - While the inspector floats, zoom moves above the legend.
    - All screenshots in `screenshots/widths/` are now checked to be exactly 360, 768 or 1280 px wide.
36. **Phone held sideways:** in landscape under 520 px tall, the tools are the short row, top left.
37. **Tooltips:** every icon-only button gets one. The canvas READMEs now say so.
38. **Layers drawer:** it has a close button. The LayerPanel and EditorPage READMEs say so.
39. **Landmarks and headings:** the StatusBar is a labelled `section`, panel titles are `h2`, and inspector section titles are `h3`. The CSS styles both.
40. **`BUNDLE-README.md.bak`:** it was a mistake. It isn't in the zip; delete it from the folder if it is still there.

One more change, which you didn't raise: on phones the zoom group is a narrow column (in, out, fit), with no level or menu, so it never collides with the scale bar.

## New tokens

- **Colour:** `color-selection-tag`, `color-selection-tag-text`.
- **Size:** `chart-line-weight` (2px), `chart-outline-weight` (1.25px).

## Still to draw

The chart cards (line, area, stacked, donut, with the chart hint and legend); the onboarding checklist; the sign-in, SSO and code screens; and the 404 and 500 pages.
