# MapImagery

What the user sees before, without and instead of imagery. Shapes never wait for imagery.

## States
- **Loading.** The draft's shapes draw at once on `color-map-ground`, and tiles fade in over them (`raster-fade-duration`: `duration-base`).
  - If tiles are still missing after 1 s, a status chip appears centred under the top controls: `.rw-map-status`, on glass, `role="status"`, with a small spinner and "Loading imagery…".
  - The attribution shows from the start.
- **Loaded.** No chip.
- **Failed.** After 10 s, or when tile errors outnumber loaded tiles, the chip says "Imagery didn’t load. Shapes are on a plain ground." with **Try again**. The icon is `image-off` in `color-warning`.
  - Single missing tiles show the plain ground in their place with no message.
  - The attribution stays while any tile is shown.
- **None.** With no imagery key, or with Plain chosen in Map layers, the map is the plain ground with no chip and no attribution.
  - Without a key, the Map layers menu shows Imagery as unavailable: "Imagery is not set up for this workspace."

## Rules
- The plain ground follows the theme. Map colours do not, and they reach 3:1 on it through the casing (light) or the line (dark): see MapStates.
- Every state works offline. Nothing on the map depends on imagery to be understood.
- Never show a broken-image icon, a grey tile grid or MapLibre's error overlay.
