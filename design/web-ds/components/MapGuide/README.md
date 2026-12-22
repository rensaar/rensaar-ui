# MapGuide

One short message on a map that says what to do now, while people draw or pick on it. It changes with each step, catches the eye when it appears or changes, and can be closed. The app owns the words; this is how they are shown. Public in `@rensaar/ui` as `MapGuide`.

## Look
- **Opaque**, never glass: `color-surface`, `color-text-strong`, `text-md`, medium weight; text 16.6:1 in light, 14.4:1 in dark.
- **Edge:** a 1 px `color-map-casing` ring plus `shadow-lg`. The casing is what keeps it apart from pale sand and soil (8.54:1 on sand), as it does for every map line; the surface's own edge would not (1.96:1).
- **Icon:** `info`, `icon-lg`, in `color-brand-text`, which is measured on the opaque surface, not on the imagery.
- At least `target-touch` high; `radius-md`; the close button is a ghost icon button, "Hide this message".
- **Where:** centred under the map's top row (the tools and Map layers), in the place of the status chip; never both at once. At most `container-prose` wide. On a map under 600 px wide (`container: rw-map`) it spans the map less `space-3` at each side.
- It never covers the bulk bar: drawing starts with nothing selected, so the bulk bar is not shown while a guide is.

## Catching the eye
- **When it appears:** it rises `space-2` and fades in over `duration-slow`.
- **When its text changes:** the new text replaces the old at once, and the guide gets `.is-new` for 2 pulses of a 3 px `color-brand` ring (`duration-slower` each). The app removes `.is-new` after that.
- **Reduced motion:** nothing moves or fades. A new guide, or a new text, shows the brand ring still, and the app removes it after 2 s. That is a change of state, not motion.

## Screen readers
- The guide is a `role="status"` live region that stays in the page while drawing, so each new text is read once, politely. Never put the text anywhere else on the page too.
- A problem is `role="alert"`, read at once.

## Closed
- The close button hides the guide. In its place, a small chrome button "Show what to do next" (`.rw-map-guide-show`, `aria-expanded="false"`) brings it back.
- It **stays closed** for the next steps, for that person, until they bring it back: people who close it have learned the steps. The live region still announces each new step to a screen reader.
- **A problem always shows**, also when the guide is closed, since nothing can be finished without fixing it. When the problem is fixed, the guide closes again.

## A problem
`.rw-map-guide--problem`: `octagon-alert` in `color-danger`, a 3 px `color-danger` ring outside the casing, and **no close button** until it is fixed. The part of the drawing that is wrong is drawn as a defect (`color-map-defect`, `map-dash-defect`). Finish stays disabled while the problem is there.

## Don't
- Don't use it for news, errors from the server or anything that isn't the next step on this map: use a Toast or an Alert.
- Don't put a link or a second button in it.
