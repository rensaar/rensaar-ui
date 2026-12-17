// MapLibre reads its tiles in a web worker, from a file of its own. Bundlers
// break the address MapLibre works out for it, so we ship the file beside our
// map and point MapLibre there (ADR 0023). Run after tsc.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const from = createRequire(import.meta.url).resolve(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
);
// Its source map is not shipped, so it must not be asked for.
const code = readFileSync(from, "utf8").replace(
  /\n\/\/# sourceMappingURL=.*\s*$/,
  "\n",
);
if (!code.includes("@license"))
  throw new Error("MapLibre's worker has lost its licence notice");
writeFileSync(
  join(import.meta.dirname, "../dist/components/Map/maplibre-worker.js"),
  code,
);
