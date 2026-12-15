# InlineEdit

Change one value where it is shown, without opening a form.

## Rules
- At rest it is plain text in a `.rw-inline` button. On hover and focus it takes a `color-state-hover` fill and shows a pencil. Its accessible name says what it changes ("Rename Pavagada Phase 2").
- Click, Enter or F2 swaps in `.rw-inline-edit`: the field, at the same size as the text it replaces (`--title` for page titles, `rw-input--sm` in lists and tables), with the text selected.
- Enter or blur saves; Escape cancels. The explicit ✓ and × buttons are for titles and touch, and they don't take focus from the field on press, so × cancels without saving first. In dense lists Enter and Escape are enough.
- On touch (`pointer: coarse`) the pencil always shows.
- While saving: `.rw-spinner` and "Saving". When saved: "Saved" in `color-success-text` for 2 s, then nothing. On error the field stays open with its message under it.
- Only for single values the person owns. A change that affects other things (resizing a block re-flows its tables) goes through the inspector or a dialog with a preview, not inline.
