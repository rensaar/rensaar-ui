# 0023. MapLibre for maps

- Status: superseded by [0026](0026-remove-the-site-components.md)
- Date: 2026-12-17

## Context

The design system's map (3.32, "Maps over imagery") draws a site's shapes over
satellite imagery: up to 15,672 of them, with casings, dashes, hatches, markers
and labels. The design system names MapLibre GL JS and says colours, widths and
dashes come from the tokens.

## Decision

- **MapLibre GL JS**, pinned, used only inside our map. Apps use `SiteMap`. The
  component isn't called `Map`, because importing that name hides JavaScript's
  own `Map`.
- **It is loaded when a map is first shown**, with a dynamic import. It needs a
  browser, and no other page should pay for it.
- **We ship a copy of its worker** beside our own file. MapLibre reads tiles in
  a web worker, from an address it works out for itself, and bundlers break
  that address. Our build copies the file, licence included, and points
  MapLibre at it with `new URL(…, import.meta.url)`, which Vite and webpack
  both understand. Storybook runs our source, so it takes MapLibre's own file.
- **Its stylesheet isn't loaded.** It styles controls we don't show, with
  colours that aren't ours. The few rules the canvas needs are utilities on our
  own element.
- **Labels use the page's fonts.** The map style has no `glyphs` address, so
  MapLibre draws the text with local fonts. It reads the weight from the first
  family name, so the list starts with "Inter Semibold", which is no font of
  ours, and the next name, "Inter Variable", is the one that draws.
- **Markers and the hatch are canvas images** drawn from the tokens at the
  screen's pixel ratio, when the map loads and when the theme changes.
- **Imagery is the app's.** An app passes the address of its tiles, with its own
  key from its own environment. The library holds no address and no key. With
  none, the map is the plain ground.

## Consequences

- One more dependency, and a worker file of about 520 KB that a browser only
  fetches when it shows a map.
- A map needs WebGL 2. Without it the map says so and the shapes list still
  works.
- The drawing is read from the tokens when the map loads and again when the
  theme changes, so no colour or width is written in the map style.
- A shape on the canvas is not an element. Screen readers get the map's label,
  its announcements and the shapes list.
- When MapLibre is updated, check the worker copy, the font trick and the smoke
  test.
