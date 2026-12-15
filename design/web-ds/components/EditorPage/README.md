# EditorPage

The layout editor: the canvas screen of SolarLayout, built from the Canvas cards.

## Layout
- **Desktop (1024 px and up):** a 56 px editor bar (back, project, view switch, Share, Export), then layers (`canvas-panel-width`) | canvas | inspector (`canvas-inspector-width`), then the status bar. The tool palette sits top left on the canvas; the legend, north arrow and scale bottom left; zoom bottom right. A running export shows in the status bar; its panel (JobProgress) opens from there.
- **Tablet (600–1023 px):** the canvas takes the width. The title truncates and the view switch scrolls when it doesn't fit. Layers open from the editor bar's Layers button as a sheet from the left, with a close button. The inspector floats over the canvas's right edge while something is selected, and zoom moves above the legend.
- **Phone (below 600 px):** the tools become a row at the bottom, zoom and the scale sit above them, the legend collapses into a button, and the inspector is a bottom sheet under the canvas that peeks with the selection's name (drag or tap to open it). The status bar shows only the selection, snapping and save state.

Placeholders — **do not ship**: the plan drawing is illustrative, not a real layout.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
