// Colour foundations, rendered from the imported tokens.json and the
// generated constants: nothing here is typed in by hand.
import { color, contrast, type ColorToken } from "@rensaar/tokens";
import tokensJson from "@rensaar/tokens/tokens.json";

interface RawToken {
  name: string;
  usage?: string;
}

const usage = new Map(
  (tokensJson.color.tokens as RawToken[]).map((t) => [t.name, t.usage ?? ""]),
);
const exposed = Object.keys(color.light) as ColorToken[];
const isStep = (n: string) => /-\d00$/.test(n);
const roles = exposed.filter((n) => !isStep(n));
const ramps = ["neutral", "accent", "error", "warning", "success"] as const;

/** The Tailwind name a token is used by (ARCHITECTURE §6.2). */
export function utilityName(token: string): string {
  const special: Record<string, string> = {
    "color-text": "ink",
    "color-text-muted": "muted",
    "color-border-control": "control",
  };
  return special[token] ?? token.replace(/^color-/, "");
}

function Chip({ token }: { token: string }) {
  return (
    <span
      aria-hidden="true"
      className="block size-8 shrink-0 border border-divider"
      style={{ background: `var(--rs-${token})` }}
    />
  );
}

export function Roles() {
  return (
    <ul className="grid list-none grid-cols-1 gap-4 p-0 tablet:grid-cols-2">
      {roles.map((token) => (
        <li key={token} className="flex gap-3">
          <Chip token={token} />
          <div className="min-w-0">
            <p className="m-0 font-mono text-code">{token}</p>
            <p className="m-0 text-caption text-muted">
              {utilityName(token)} · light {color.light[token]} · dark{" "}
              {color.dark[token]}
            </p>
            <p className="m-0 text-body-sm">{usage.get(token)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Ramps() {
  return (
    <div className="flex flex-col gap-6">
      {ramps.map((ramp) => (
        <section key={ramp} aria-label={`${ramp} ramp`}>
          <h3 className="m-0 mb-2 font-heading text-heading-5">{ramp}</h3>
          <ol className="grid list-none grid-cols-3 gap-2 p-0 tablet:grid-cols-9">
            {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => {
              const token = `color-${ramp}-${String(step)}` as ColorToken;
              return (
                <li key={step} className="flex flex-col gap-1">
                  <Chip token={token} />
                  <span className="font-mono text-code">{step}</span>
                  <span className="text-caption text-muted">
                    {color.light[token]}
                    <br />
                    {color.dark[token]}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** Every required pair, with its ratio in both themes, from the generated table. */
export function ContrastTable() {
  const rows = contrast.filter((r) => r.theme === "light");
  const dark = (fg: string, bg: string, min: number) =>
    contrast.find(
      (r) => r.theme === "dark" && r.fg === fg && r.bg === bg && r.min === min,
    );
  const verdict = (ratio: number | undefined, min: number) =>
    ratio !== undefined && ratio >= min ? "Pass" : "Fail";
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-body-sm">
        <caption className="pb-2 text-left text-caption text-muted">
          Text needs 4.5:1; control edges, focus rings and icons need 3:1.
        </caption>
        <thead>
          <tr className="border-b border-divider text-left text-table-head text-muted uppercase">
            <th scope="col" className="py-2 pr-4">
              Pair
            </th>
            <th scope="col" className="py-2 pr-4">
              Used for
            </th>
            <th scope="col" className="py-2 pr-4">
              Needs
            </th>
            <th scope="col" className="py-2 pr-4 text-right">
              Light
            </th>
            <th scope="col" className="py-2 text-right">
              Dark
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const d = dark(r.fg, r.bg, r.min);
            return (
              <tr
                key={`${r.fg}/${r.bg}/${String(r.min)}/${r.what}`}
                className="border-b border-divider"
              >
                <td className="py-2 pr-4 font-mono text-code">
                  {r.fg} on {r.bg}
                </td>
                <td className="py-2 pr-4">{r.what}</td>
                <td className="py-2 pr-4 font-dense text-data">{r.min}:1</td>
                <td className="py-2 pr-4 text-right font-dense text-data tabular-nums">
                  {r.ratio.toFixed(2)} {verdict(r.ratio, r.min)}
                </td>
                <td className="py-2 text-right font-dense text-data tabular-nums">
                  {d?.ratio.toFixed(2)} {verdict(d?.ratio, r.min)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
