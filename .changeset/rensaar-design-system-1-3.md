---
"@rensaar/tokens": minor
"@rensaar/ui": minor
---

Rensaar Design System 1.3: the blueprint frame's corner marks are tokens.
`@rensaar/tokens` adds `--rs-color-blueprint-mark` (ink at 63%, 4.6:1 light
and 6.6:1 dark), `--rs-blueprint-mark-size` / `-offset` / `-stroke` and the
`blueprint` constant, and exports the design system's reference photograph
as `@rensaar/tokens/photography/reference-photo.jpg`. The contrast table
composites translucent colours before measuring. `@rensaar/ui/theme.css`
adds `bg-blueprint-mark` and the `size-mark`, `*-mark-offset` and
`*-mark-stroke` utilities.
