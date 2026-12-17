// A PreToolUse hook (.claude/settings.json). When Claude is about to write a
// test or a story, it puts the rules in docs/TESTING.md in front of it. It
// never blocks the edit.
import { readFileSync } from "node:fs";

const TEST_FILE = /\.(?:test|stories)\.[cm]?[jt]sx?\b/;
// A shell command that writes, rather than one that only runs or reads tests.
const WRITES =
  /\bsed\s+-i|\bperl\s+-[a-z]*i|\bpython3?\b|\bnode\s+-e|\btee\b|>\s*\S*\.(?:test|stories)\.|\b(?:mv|cp|rm)\s/;

const input = JSON.parse(readFileSync(0, "utf8"));
const { tool_name: tool, tool_input: args = {} } = input;

const touchesTests =
  tool === "Bash"
    ? TEST_FILE.test(args.command ?? "") && WRITES.test(args.command ?? "")
    : TEST_FILE.test(args.file_path ?? "");

if (touchesTests)
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        additionalContext: [
          "This changes a test or a story. Follow docs/TESTING.md; read it now if you haven't in this session.",
          "- Say what breaks for someone if it fails. Test it once, in the layer that can see it; extend a test that is there before adding one.",
          "- See it fail: break the code, watch it fail, put the code back.",
          "- No real time, network, map data or class names. No snapshots, no story that only renders.",
          "- No story copied for another width or theme. Never use !test, a skip or a looser check to get past a failure.",
          "- Removing a test: name what still covers it in the pull request.",
        ].join("\n"),
      },
    }),
  );
