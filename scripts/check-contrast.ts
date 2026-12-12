// pnpm check:contrast
//
// Every text pair the components use must reach 4.5:1 and every control edge,
// focus ring and icon 3:1, in light and dark (ARCHITECTURE §6.6). A port of
// the design system plugin's scripts/check_contrast.py.
import { checkAll } from "../packages/tokens/build/contrast.ts";
import { loadModel, readSource } from "../packages/tokens/build/model.ts";

const { tokens, info, importedFonts } = readSource();
const results = checkAll(loadModel(tokens, info, importedFonts));

let theme = "";
for (const r of results) {
  if (r.theme !== theme) {
    theme = r.theme;
    console.log(`\n${theme}`);
  }
  console.log(
    `  ${r.pass ? "ok  " : "FAIL"} ${r.ratio.toFixed(2).padStart(6)}:1 (need ${String(r.min)}) ${r.fg} on ${r.bg}: ${r.what}`,
  );
}
const failing = results.filter((r) => !r.pass);
console.log(`\n${String(failing.length)} failing pair(s)`);
if (failing.length > 0) process.exit(1);
