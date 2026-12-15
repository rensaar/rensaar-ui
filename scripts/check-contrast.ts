// pnpm check:contrast: WCAG contrast of every pair the design system
// documents, in both themes, read from packages/tokens/src/tokens.json.
import { checkAll } from "../packages/tokens/build/contrast.ts";
import { loadModel } from "../packages/tokens/build/model.ts";

const results = checkAll(loadModel());
const failures = results.filter((r) => !r.pass);

for (const r of failures)
  console.error(
    `FAIL ${r.theme.padEnd(5)} ${r.fg} (${r.fgValue}) on ${r.bg} (${r.bgValue}): ` +
      `${r.ratio.toFixed(2)}, needs ${String(r.min)} (${r.what})`,
  );
if (failures.length > 0) {
  console.error(
    `${String(failures.length)} of ${String(results.length)} pairs fail.`,
  );
  process.exit(1);
}
console.log(`Contrast: all ${String(results.length)} pairs pass.`);
