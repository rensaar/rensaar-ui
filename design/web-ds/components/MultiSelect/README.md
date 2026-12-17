# MultiSelect

Choose several values from a list: regions, owners, statuses.

## With a mouse and keyboard
The field holds the chosen values as `.rw-tag`s in the order they were chosen, with a type-to-filter input after them. The list below shows a checkbox on every option, a count, and an "All" row at the top that is indeterminate when some are chosen.
- Each tag's remove button (`.rw-tag-remove`) is drawn at 20 px. Its hit area (`.rw-hit`) is `target-compact` (24 px) and never overlaps the next tag.
- **Typing highlights the first match,** as the combobox does (Select, "Combobox highlight"): each keystroke moves the highlight (`.is-active`, `aria-activedescendant`) to the first option that matches and isn't disabled; no match, no highlight. **Enter** toggles the highlighted option and keeps the list open.
- **Space is text once letters are typed,** so "Tamil Nadu" and a new value like "Tender 2027" can be typed. Space toggles the highlighted option only when the input is empty, or after the arrow keys have moved the highlight. Typing again makes Space text again. The list stays open. The key hints sit under the list, not inside its scrolling area. Backspace in the empty input removes the last tag. Escape closes.
- More tags than fit on two lines collapse to "+4 more".

## On touch (`pointer: coarse`)
No tags and no small × buttons. The field is a summary: "**3 selected** · Karnataka, Rajasthan, Gujarat", or the placeholder when nothing is chosen. Tapping it opens a bottom sheet with a search field and full-width rows at `target-touch` (44 px), each with its own checkbox. Untick a row to remove it. Clear sits in the sheet header, and Done shows the count.
