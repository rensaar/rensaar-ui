# ZoomControls

Zoom out, the current level, zoom in and fit, bottom right of the canvas.

## Rules
- `.rw-chrome.rw-zoom`: two `.rw-tool` buttons around `.rw-zoom-value`, then a hairline and Fit to site. The value is a button that opens the zoom menu above it (zoom in and out, Fit to site, Fit to selection, presets), shown here open.
- The value shows a whole percentage in tabular figures and updates as people pinch or scroll; it never animates through numbers.
- Shortcuts: `+` and `−`, `⇧0` actual size (100%), `⇧1` fit to site, `⇧2` fit to selection; the menu lists them all. Pinch and ⌘-scroll zoom about the pointer.
- On phones the group stays bottom right, above the tool row, as a narrow column of zoom in, zoom out and fit, in that order; the level and its menu drop out (people pinch).
