# Patterns

Background textures for marketing heroes, empty states and auth pages. They sit behind content and never compete with it.

## The set
- `rw-pattern-dots`: a 20px dot grid in `color-pattern-dot` — a nod to a site plan.
- `rw-pattern-grid`: a 40px line grid in `color-pattern` — for technical or "how it works" sections.
- `rw-glow`: one soft brand-tinted radial glow from the top, `color-brand-subtle-hover`.
- `rw-fade-mask`: fades any pattern out from the top centre so edges stay clean.

## Rules
One pattern per section and at most one patterned surface per page (the Hero and inverse bands counted together), always faded, never behind body text or tables, never in the app's working screens. Both colours are translucent ink in light and translucent white in dark, so a pattern reads the same over the plain page and over a glow. Patterns are optional everywhere: the Hero and inverse bands default to none.

These classes are for page backgrounds (`color-pattern`). On an inverse band use `.rw-band-pattern--grid` or `--dots` instead (see CtaBand), which draw in `color-pattern-line-on-inverse` / `color-pattern-dot-on-inverse`.
