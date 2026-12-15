# Select

Choose one value from a list: a native select for short lists, a searchable combobox for long ones.

## When to use
- Fewer than ~8 known options: native `<select class="rw-select">`.
- Long or searchable lists (sites, customers, regions): a combobox — `.rw-input-wrap` with a search icon, then `.rw-popover.rw-listbox` of `.rw-option` rows. Highlight the matched text with `<mark>`; the selected option gets `aria-selected="true"` and a check.
- Two to four options that are all worth seeing: Segmented control or radio group instead.

## The consumer provides
Label, options, value, and for a combobox the filtering and keyboard behaviour (`role="combobox"`, arrow keys, Enter, Escape).
