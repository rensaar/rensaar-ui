// Storybook runs the library's source, which has no built worker file beside
// it, so it takes MapLibre's own. main.ts puts this in worker-url.ts's place.
import url from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

export const workerUrl = (): string => url;
