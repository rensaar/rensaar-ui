# CtaBand

The closing call to action: a dark inverse band with one headline and two buttons.

## Rules
`color-bg-inverse` with `radius-2xl` and the band glow (brand from the top, teal at the lower right) in `color-glow-brand-on-inverse` and `color-glow-teal-on-inverse`, the same in both themes. Never the page glows (`color-glow-brand`…). Once per page, just above the footer. The secondary button is an outline on the dark ground.

## Pattern (optional)
- `pattern`: none (default), `grid` or `dots`. With none, the band is the dark ground and the glow only; that is the approved default.
- A pattern is a `.rw-band-pattern` layer (`--grid` or `--dots`) behind the content, faded from the top centre. Lines use `color-pattern-line-on-inverse` (6% white) and dots `color-pattern-dot-on-inverse` (10% white), the same in both themes because the band is dark in both. Never `color-pattern`, which is for light page backgrounds, and no extra opacity on the layer.
- Use at most one patterned band per page, and never a pattern on a band that already sits on a patterned page section.
- Contrast is checked at the worst point (glow peak under a pattern line): text stays at 4.5:1 or above and the focus ring at 3:1 or above in both themes.
