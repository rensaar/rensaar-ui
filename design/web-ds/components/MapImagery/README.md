# MapImagery

What the user sees before, without and instead of imagery. Shapes never wait for imagery.

## States
- **Loading.** The draft's shapes draw at once on `color-map-ground`, and tiles fade in over them (`raster-fade-duration`: `duration-base`).
  - If tiles are still missing after 1 s, a status chip appears centred under the top controls: `.rw-map-status`, on glass, `role="status"`, with a small spinner and "Loading imagery…".
  - The attribution shows from the start.
- **Loaded.** No chip.
- **Failed.** After 10 s, or when tile errors outnumber loaded tiles, the chip says "Imagery didn’t load. Shapes are on a plain ground." with **Try again**. The icon is `image-off` in `color-warning`.
  - Single missing tiles show the plain ground in their place with no message.
  - It has a **Dismiss** (✕) button. Dismissed, it stays away until the next failure after Try again or a reload.
  - **The map never moves because a notice appears.** No refit, no pan: moving the map unasked loses the user's place. While the notice shows, it counts as top chrome for the *next* fit (Fit the site, Zoom to selection, flying to a shape); a label under it in the meantime is fine.
  - The attribution stays while any tile is shown.
- **None.** With no imagery key, or with Plain chosen in Map layers, the map is the plain ground with no chip and no attribution.
  - Without a key, the Map layers menu shows Imagery as unavailable: "Imagery is not set up for this workspace."

- **No map.** When the browser can't draw the map (no WebGL, or the map fails to start), the map area is the plain ground with an empty state: `monitor-x`, "This browser can’t show the map", "Every shape is in the list. You can mark, fix and confirm from there." No retry, no attribution and no map chrome. Everything else on the page works, because the list is the full way in. On the site page the second line reads "The site’s figures and revisions are in the panel."

## Rules
- The plain ground follows the theme. Map colours do not, and they reach 3:1 on it through the casing (light) or the line (dark): see MapStates.
- Every state works offline. Nothing on the map depends on imagery to be understood.
- Never show a broken-image icon, a grey tile grid or MapLibre's error overlay.
