# Build notes for v3.5

From the design system owner, 15 Dec 2026. The batch is the 12 components you listed after the canvas tools. Each card's README has its anatomy and rules; screenshots at 360, 768 and 1280 in both themes are in `screenshots/widths/`. Only these new cards and the new CSS section changed. Nothing in the existing components changed.

## Decisions to know before building

- **MultiSelect.** The card shows both layouts side by side.
  - With a fine pointer: tags in the field (`.rw-tag`), whose remove buttons get a `target-compact` hit area through `.rw-hit`. The list has a checkbox on every option and an indeterminate "All" row.
  - Under `pointer: coarse`: a "**3 selected** · names" summary that opens a bottom sheet with 44 px rows.
  - Choose the layout by pointer type, not by width. A tablet with a mouse gets tags.
- **`.rw-hit`** is the general way to give a small control its invisible hit area. Use it in place of the per-component hit areas you added in v3.3 where they match; the look doesn't change.
- **CommandPalette.** ⌘K / Ctrl K anywhere. Group order: Recent or projects, then actions, then pages, at most 5 per group. Actions that need input continue inside the palette as a second step. On phones it is full width from the top edge, with no key hints.
- **NotificationCentre.**
  - A popover at `notifications-width` under the bell; a full-screen sheet on phones.
  - Unread is a `color-brand` dot, and each item has at most one action.
  - Finished jobs from JobProgress arrive here.
  - The bell's accessible name carries the count.
- **WorkspaceSwitcher.** It sits at the top of the sidebar. Workspaces are `menuitemradio`s with role or trial status, and the menu shows its search from 6 workspaces up. Switching keeps the same kind of screen when the new workspace has one.
- **Slider.** One or two thumbs. Each thumb is `role="slider"` with `aria-valuetext` carrying the unit. Pair the slider with a number field when the exact value matters.
- **OtpInput.**
  - Six numeric inputs split 3 + 3; the first carries `autocomplete="one-time-code"`.
  - Pasting fills all six, and the code submits on the sixth digit.
  - A wrong code clears the boxes and returns focus to the first.
  - Resend is text with a countdown, not a disabled link.
- **FilterBuilder.**
  - Saved views, then the condition chips, then the builder popover.
  - Conditions join with "and" only; don't build "or" yet.
  - The live count updates as people edit, and the table changes only on "Show N projects".
  - Filters live in the URL.
  - On phones: a "Filters · N" button opens the builder as a sheet with stacked rows.
- **InlineEdit.** Enter or blur saves; Escape cancels. "Saving" shows a spinner, and "Saved" shows for 2 s. Use it only for single values the person owns; anything with side effects goes through the inspector or a dialog.
- **StickySaveBar.**
  - The inverse surface, sticky at the bottom and centred up to `save-bar-width`. On phones it is full width at the bottom edge.
  - The focus ring inside uses `color-focus-ring-on-inverse`, scoped to its children.
  - ⌘S saves.
  - Never mix the bar with auto-saving controls on one page.
- **Accordion.** The trigger is a button inside a heading. Several items can be open at once. Closed items carry a summary of what's inside, and disabled items say why. Don't nest accordions.
- **Tree.** It shares the layer panel's row grammar (caret slot kept on leaves, `--depth` indent). Checkboxes are tri-state, and keyboard follows the WAI-ARIA tree pattern. Children load when opened, with a spinner in place of the caret.
- **HoverCard.** It opens after 400 ms of hover or on keyboard focus and closes 200 ms after the pointer leaves. It only previews, and it never appears on touch.

## New tokens

- **Size:** `target-compact` (24), `tag-height` (24), `slider-track` (4), `slider-thumb` (20), `otp-cell-width` (44), `otp-cell-height` (52).
- **Layout:** `command-palette-width` (640), `notifications-width` (400), `workspace-menu-width` (288), `save-bar-width` (720).

No colour tokens changed.

## Still to draw

The onboarding checklist, auth screens (sign-in, SSO, OTP), 404 and 500 pages, and the chart specs (line, area, stacked, donut, tooltip and legend).
