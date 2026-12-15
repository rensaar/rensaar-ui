# Illustrations

Spot illustrations: small, flat, line-and-fill drawings of the things Rensaar's products work with — panel rows, site boundaries, inverters, batteries — for empty states, onboarding, success screens and marketing feature tiles.

## Style
- Inline SVG on a 160 × 120 viewBox, drawn from four token roles so they re-colour with the theme: `color-illo-line` (1.5px round strokes), `color-illo-fill` (brand tint), `color-illo-fill-2` (neutral), `color-illo-accent` (brand). `color-illo-sun` (amber) is the one warm note: the sun, at most once per drawing.
- One projection for the whole set: flat front view, a soft ground ellipse, 1.5px (`illo-stroke`) strokes — finer than the UI's 1.75 icon stroke because the art is drawn larger. No gradients, no people, no 3D renders, no stock imagery, no emoji.
- Use the classes `.rw-illo` with `ln`, `f1`, `f2`, `ac`, `sun`, `dash` on the shapes; never hard-code colours.

## Where
First-run empty states (at 160px, above the title; filtered-empty states keep the small icon tile), onboarding steps, success screens, marketing feature tiles and the 404 page. Not in tables, forms, navigation or as decoration on busy screens. Always with a text title; give the SVG `role="img"` and an `aria-label`, or `aria-hidden` when the text says it all.

## Making new ones
Start from one of these, keep the 160 × 120 frame, the 1.5px stroke and the four roles. Add finished drawings to this card so there is one set.
