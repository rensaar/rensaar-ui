# Hero

The top of a marketing page: an announcement pill, the headline, a lead paragraph, two calls to action, a reassurance line and the product, over the dawn backdrop.

## Rules
- Headline in `display-2xl` (72px desktop) → `display-xl` (60 tablet) → `display-lg` (48 mobile): Inter at its Display optical size, weight `font-weight-display` (620), tight tracking, `text-wrap: balance`. Eight to ten words, says the outcome.
- `lead` 20px muted, one or two sentences. CTAs `rw-btn--xl`: primary first.
- Below it: a real product screen in a browser frame with `shadow-2xl`, a lit top edge and an 8° tilt — never a stock photo or an abstract 3D render.

## Backdrop
The dawn backdrop is three glows: brand blue from the top centre, teal at the upper right and sun at the upper left, in `color-glow-brand`, `-teal` and `-sun`. It is the hero's only glow: no `rw-glow` on top of it.

- `motion`: `settle` (default) or `still`.
- `still` is the single layer `.rw-hero-backdrop`.
- `settle` is `.rw-hero-backdrop rw-hero-backdrop--layered rw-hero-backdrop--settle` with three children, `.rw-hero-glow--brand`, `--teal` and `--sun`. After it settles it is identical to `still`.

### How it moves
When the page loads, the glows glide once into their rest positions and stop. Nothing moves after that.
- **Brand:** starts half of `hero-drift-x` to the left at scale `hero-drift-scale` (1.08), and settles sideways to rest and scale 1 over the full settle time. It never moves vertically, so the top edge stays lit.
- **Teal:** starts up and to the right by `hero-drift-x` (12%) and `hero-drift-y` (10%) of its own size, and settles down and left over 0.875 of the settle time.
- **Sun:** starts up and to the left by the same distances, and settles down and right over 0.9375 of the settle time.
- All three use `ease-drift`, a sine in-out, so they start and stop softly. Each runs once, from the page load, with no delay and fill `both`.
- The same motion in both themes.

### Settle time (configurable)
- One setting for the whole library, default `duration-hero-settle` (5 s). The library takes it as a number of milliseconds from 0 to 5000, applied as `--hero-settle-duration` on the backdrop or any ancestor.
- The CSS caps it at 5 s with `min()`, so a larger value still ends at 5 s. 0 means no motion: the hero renders still.
- The teal and sun glows take 0.875 and 0.9375 of it, so the three never stop at the same moment.
- 5 s is a ceiling, not just a default: motion that ends within 5 s needs no pause control (WCAG 2.2.2, Pause, Stop, Hide). Longer would need one.
- Never loop it, replay it on scroll or hover, delay it, or lengthen it past 5 s.
- Under `prefers-reduced-motion: reduce` there is no animation: the glows start at rest.
- It plays when the hero first renders: on a full page load, or when a client-side route mounts the hero.

### Performance
- Only `transform` moves: whole glow layers translate and scale.
- Never animate `background`, `background-position`, gradient stops, `filter`, `opacity` or size.
- No JavaScript. Three layers at most.

## Pattern (optional)
- `pattern`: `none` (default), `dots` or `grid`. With `none` the hero is the backdrop alone; nothing else changes.
- A pattern is `.rw-hero-pattern` plus `rw-pattern-dots` or `rw-pattern-grid`, with no `rw-fade-mask`: `.rw-hero-pattern` has its own mask, which fades from the top and keeps the text column clear. It is one absolute layer above the backdrop and below the content.
- Dots use `color-pattern-dot` and lines `color-pattern`. Both are translucent, so the pattern reads the same over the plain page and over the glows, in both themes:
  - dots: about 1.34–1.36:1 in light and 1.30–1.36:1 in dark against what lies under them;
  - lines: about 1.2:1.
- At most one patterned surface per page, the hero and inverse bands counted together. A patterned hero and a patterned CtaBand never share a page.

## Contrast
Checked in Chromium at 360, 768 and 1280 px. Each glow was stepped through 5 points of its settle path (125 combinations), and every text and focus box was checked against the worst pixel any combination puts under it. The pattern never sits under text, so it does not count.

**Worst at any moment of the settle, light / dark:**
- `color-text` (headline and body): 11.13 / 14.41.
- `color-text-muted` (lead, reassurance line): 5.36 / 7.64.
- Focus ring: 4.41 with `color-focus-ring-on-glow` (brand blue) in light, and 6.24 in dark.

**Focus ring.** In light, the plain `color-focus-ring` falls to 2.93 over the blue-green glow at 360 px, even at rest. So inside `.rw-hero`, `:focus-visible` uses `color-focus-ring-on-glow`.

**Bar.** Text must be 4.5:1 or above and the ring 3:1 or above at every moment of the settle. The top edge, where the brand glow peaks, holds no text.

**Placeholder — do not ship:** the product render here is a sketch; replace it with a real SolarLayout screen before publishing.
