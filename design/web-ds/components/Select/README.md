# Select

Choose one value from a list: a native select for short lists, a searchable combobox for long ones.

## When to use
- Fewer than ~8 known options: native `<select class="rw-select">`.
- Long or searchable lists (sites, customers, regions): a combobox — `.rw-input-wrap` with a search icon, then `.rw-popover.rw-listbox` of `.rw-option` rows. Highlight the matched text with `<mark>`; the selected option gets `aria-selected="true"` and a check.
- Two to four options that are all worth seeing: Segmented control or radio group instead.

## The consumer provides
Label, options, value, and for a combobox the filtering and keyboard behaviour (`role="combobox"`, arrow keys, Enter, Escape).

## Combobox highlight
- While the person types, the first option that matches and isn't disabled is highlighted (`.is-active`, `aria-activedescendant`), so Enter chooses it. Each keystroke moves the highlight to the new first match; arrow keys move it from there.
- Opening the list without typing highlights the selected option if there is one, otherwise nothing; Enter then does nothing.
- No match: no highlight, and Enter does nothing (or creates a value, where creating is allowed).
