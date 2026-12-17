/**
 * Where the browser finds MapLibre's worker: a copy of its file that the build
 * puts beside this one (scripts/copy-map-worker.ts, ADR 0023). Written like
 * this, Vite and webpack both see the file and ship it with the app.
 */
export const workerUrl = (): string =>
  new URL("./maplibre-worker.js", import.meta.url).href;
