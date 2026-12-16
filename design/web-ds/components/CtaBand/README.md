# CtaBand

The closing call to action: a dark inverse band with one headline and two buttons.

## Rules
`color-bg-inverse` with `radius-2xl` and the band glow (brand from the top, teal at the lower right) in `color-glow-brand-on-inverse` and `color-glow-teal-on-inverse`, the same in both themes. Never the page glows (`color-glow-brand`…). Once per page, just above the footer. The secondary button is an outline on the dark ground.

## Pattern (optional)
- `pattern`: none (default), `grid` or `dots`. With none, the band is the dark ground and the glow only; that is the approved default.
- A pattern is a `.rw-band-pattern` layer (`--grid` or `--dots`) behind the content, faded from the top centre. Lines use `color-pattern-line-on-inverse` (6% white) and dots `color-pattern-dot-on-inverse` (10% white), the same in both themes because the band is dark in both. Never `color-pattern`, which is for light page backgrounds, and no extra opacity on the layer.
- Use at most one patterned band per page, and never a pattern on a band that already sits on a patterned page section.
- Contrast is checked at the brightest point the band can render, the brand glow's peak (top centre) under the pattern:
  - grid: a crossing of two lines (two 6% layers, about 11.6% white);
  - dots: a dot centre at the full 10%.
  - The teal glow peaks at the lower right and has faded out by the brand peak, so the two are never counted together at full strength.
- Measured on the rendered band in Chromium at 2x, over the whole band including its top edge (the brand glow peaks at y = 0). Dark / light, text-inverse-muted and focus-ring-on-band:
  - grid crossing: 4.66 / 4.87 and 3.39 / 3.54;
  - dot centre: 4.85 / 5.10 and 3.53 / 3.71.
- These are the figures the library's contrast check asserts. Text must stay at 4.5:1 or above and the focus ring at 3:1 or above. Text never sits in the band's top padding, so the real margin is larger.
