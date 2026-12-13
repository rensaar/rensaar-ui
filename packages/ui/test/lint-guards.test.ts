// The lint guards (ARCHITECTURE §6.6) fail the deliberately bad fixture and
// pass the good one, under the repo's real ESLint config.
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const REPO_ROOT = new URL("../../../", import.meta.url).pathname;
const RULE = "rensaar/no-off-brand-styles";

async function lint(fixture: string) {
  const eslint = new ESLint({ cwd: REPO_ROOT, ignore: false });
  const [result] = await eslint.lintFiles([
    `packages/ui/test/fixtures/${fixture}`,
  ]);
  if (!result) throw new Error("no lint result");
  return result.messages.filter((m) => m.ruleId === RULE);
}

// Each test starts ESLint with type information from cold. That takes about
// 1.5s alone but over 5s (Vitest's default limit) on a CI runner busy with the
// other test files, so these tests get a longer limit. The checks are unchanged.
describe("lint guards", { timeout: 30_000 }, () => {
  it("flag every off-brand style in the bad fixture", async () => {
    const messages = await lint("bad-component.ts");
    const byLine = new Map<number, string[]>();
    for (const m of messages)
      byLine.set(m.line, [...(byLine.get(m.line) ?? []), m.message]);
    // Every line marked "bad" is flagged at least once.
    expect([...byLine.keys()].sort((a, b) => a - b)).toEqual([
      3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
    expect(
      messages.filter((m) =>
        m.message.includes("off the design system's spacing scale"),
      ),
    ).toHaveLength(4);
    expect(
      messages.filter((m) => m.message.startsWith("Raw number")),
    ).toHaveLength(1);
  });

  it("pass on-brand code", async () => {
    expect(await lint("good-component.ts")).toEqual([]);
  });
});
