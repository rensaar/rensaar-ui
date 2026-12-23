# CanvasLegend

The canvas legend, scale bar and north arrow, bottom left.

## Rules
- **Legend** (`.rw-chrome.rw-canvas-legend`): only the layers that are visible, in layer order, with the same swatches as the layer panel and a count or length. It collapses to a "Legend" button below tablet and when the canvas is narrower than 600px.
- **On wider canvases it opens and closes too:** its heading is a button (`.rw-canvas-legend-toggle`, `aria-expanded`) with a chevron at its right end. Closed, only the heading line shows; the app keeps the choice for the session.
- **Scale bar** (`.rw-scalebar`): four blocks of nominal width `scale-bar-segment` (stretching between 0.75× and 1.5× of it, so the labels stay round) alternating `color-text-strong` and clear, labelled at 0, half and full length in round numbers (10, 20, 50, 100, 200, 500 m, 1 km). The length snaps as people zoom, so the labels stay round. Its accessible name states the full length.
- **North arrow** (`.rw-north`): the north needle is `color-danger`, the south `color-text-muted`. Rotate it with `--bearing` when the view is rotated. It is a button: clicking it turns north up again.
- All three sit on `.rw-chrome` glass, so they read over tables and roads. Keeping them clear of the selection is the app's job, since only the app knows where the selection is.
