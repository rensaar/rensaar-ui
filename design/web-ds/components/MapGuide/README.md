# MapGuide

One short message on a map that says what to do now, while people draw or pick on it. It changes with each step and catches the eye when it appears or changes. It can be closed only when it holds no buttons for a step in progress. The app owns the words; this is how they are shown. Public in `@rensaar/ui` as `MapGuide`.

## Its buttons
- **A message and the buttons for its step are in 1 place:** `.rw-map-guide-actions`, under the text, inside the guide. No button for the present step is anywhere else on the screen. Since 3.53 this replaces MapDrawActions.
- At most 3: the step's main action (primary, such as Finish area, Add another), then the others (secondary: Remove last corner, Undo), then Cancel (secondary, like the others) if leaving the step needs a button. No button in a guide is ghost or text-only: each looks like a button, and only the main one is primary. A docked guide adds the place button (Place corner, Place tree) as a 4th, so it holds Cancel, Remove last corner, Finish area and Place corner. `control-sm`, `target-touch` on touch.
- **Icons in a guide only inform.** Every action is a Button with a word; the only icon button is the close button, where there is one.
- A step that is busy for a moment (a shape being moved or saved) shows `.is-busy`: a spinner in place of the icon, and no buttons until it ends.

## Look
- **Opaque**, never glass: `color-surface`, `color-text-strong`, `text-md`, medium weight; text 16.6:1 in light, 14.4:1 in dark.
- **Edge:** a 1 px `color-map-casing` ring plus `shadow-lg`. The casing is what keeps it apart from pale sand and soil (8.54:1 on sand), as it does for every map line; the surface's own edge would not (1.96:1).
- **Icon:** `info`, `icon-lg`, in `color-brand-text`, which is measured on the opaque surface, not on the imagery.
- At least `target-touch` high; `radius-md`.
- **On a wide map it is 1 row when it fits:** the text, then its buttons at the right end, so it covers as little land as it can. It grows up to `container-app` wide; when the text and buttons do not fit, the buttons wrap to a second row, at the right. On a narrow map the buttons always take their own row.

## The close button
- **A guide that holds the buttons of a step in progress has no close button** (Cancel, Finish area, Remove last corner, Place corner): closing it would take those buttons away. Leaving the step is Cancel.
- **A guide that only informs, or offers Undo or Add another, has one:** a ghost icon button, "Hide this message". Closing it hides that message only; the next message shows as usual.
- A problem has none (see below).
- **Where:** centred under the map's top row (the tools, Map layers and Fit the site), in the place of the status chip; never both at once. At most `container-prose` wide.
  - **It never covers the shape being drawn or edited.** When the shape's bounds, plus `space-6`, reach under the guide, it moves to the bottom centre (`.rw-map-guide--bottom`), `space-3` above the attribution. It moves back only when the shape leaves the bottom, so it does not jump between each corner.
  - It never covers the map's chrome, Fit the site included: at the bottom it sits above the zoom row.
  - On a narrow touch map, while it is docked, the zoom column steps aside: people pinch to zoom.
- **On a narrow map** (under 600 px, `container: rw-map`) it spans the map less `space-3` at each side, under the top row. **On a narrow touch map, while drawing,** it is docked at the bottom (`.rw-map-guide--docked`), and its main button (Place corner, Place tree) is the last, at the right end, at least 3 times `target-touch` wide. It stays in that spot from one corner to the next, in reach of the right thumb, while the cross stays at the centre of the map.
- It never covers the bulk bar: drawing starts with nothing selected, so the bulk bar is not shown while a guide is.

## Catching the eye
- **When it appears:** it rises `space-2` and fades in over `duration-slow`.
- **When its text changes:** the new text replaces the old at once, and the guide gets `.is-new` for 2 pulses of a 3 px `color-brand` ring (`duration-slower` each). The app removes `.is-new` after that.
- **Reduced motion:** nothing moves or fades. A new guide, or a new text, shows the brand ring still, and the app removes it after 2 s. That is a change of state, not motion.

## Screen readers
- The guide is a `role="status"` live region that stays in the page while drawing, so each new text is read once, politely. Never put the text anywhere else on the page too.
- A problem is `role="alert"`, read at once.

## Closed
- Withdrawn in 3.54: the button "Show what to do next" (`.rw-map-guide-show`). A guide for a step in progress cannot be closed, so nothing needs bringing back.

## A problem
`.rw-map-guide--problem`: `octagon-alert` in `color-danger`, a 3 px `color-danger` ring outside the casing, and **no close button** until it is fixed. The part of the drawing that is wrong is drawn as a defect (`color-map-defect`, `map-dash-defect`). Finish stays disabled while the problem is there.

## Don't
- Don't use it for news, errors from the server or anything that isn't the next step on this map: use a Toast or an Alert.
- Don't put a link in it, and don't put the step's buttons anywhere else.
