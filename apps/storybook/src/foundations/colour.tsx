import { changes, contrast } from "@rensaar/tokens";
import {
  Heading,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
} from "@rensaar/ui";
import { cssVar, TokenTable, tokensWhere, valueOf } from "./tokens";

const Swatch = ({ name }: { name: string }) => (
  <span
    aria-hidden="true"
    className="block size-8 rounded-sm shadow-hairline-strong"
    style={{ background: cssVar(name) }}
  />
);

const GROUPS: [title: string, test: RegExp][] = [
  ["Grounds and surfaces", /^color-(?:bg|surface|skeleton|scrim)/],
  ["Text", /^color-text/],
  ["Borders and focus", /^color-(?:border|focus)/],
  ["Brand", /^color-brand/],
  ["States and controls", /^color-(?:state|switch|inverse)/],
  ["Status", /^color-(?:success|warning|danger)/],
  ["Charts", /^color-chart/],
  ["Avatars", /^color-avatar/],
  ["Light, texture and illustration", /^color-/],
];

const semantic = tokensWhere(
  (_, i) => i.tier === "semantic" && i.family === "color",
);

/** Each colour goes to the first group that takes it; none is left out. */
const grouped = GROUPS.map(([title, test], g) => ({
  title,
  names: semantic.filter(
    (n) => test.test(n) && !GROUPS.slice(0, g).some(([, t]) => t.test(n)),
  ),
}));

export function Roles() {
  return (
    <div className="flex flex-col gap-8">
      {grouped.map(({ title, names }) => (
        <section key={title} className="flex flex-col gap-3">
          <Heading level={2} size={3}>
            {title}
          </Heading>
          <TokenTable
            label={title}
            names={names}
            sample={(name) => <Swatch name={name} />}
          />
        </section>
      ))}
    </div>
  );
}

export function Ramps() {
  const hues = ["brand", "neutral", "success", "warning", "danger"];
  return (
    <div className="flex flex-col gap-6">
      {hues.map((hue) => (
        <section key={hue} aria-label={`${hue} ramp`}>
          <p className="mb-2 font-semibold text-strong">{hue}</p>
          <ol className="grid grid-cols-4 gap-2 tablet:grid-cols-6 desktop:grid-cols-12">
            {tokensWhere(
              (n, i) =>
                i.tier === "primitive" &&
                i.family === "color" &&
                n.startsWith(`${hue}-`),
            ).map((name) => (
              <li key={name} className="text-xs text-muted">
                <span
                  aria-hidden="true"
                  className="mb-1 block h-control-lg rounded-sm shadow-hairline"
                  style={{ background: cssVar(name) }}
                />
                {name.slice(hue.length + 1)}
                <br />
                {valueOf(name).light}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** Every pair the components use, with its ratio in both themes. */
export function ContrastTable() {
  const rows = contrast.filter((r) => r.theme === "light");
  const dark = (row: (typeof rows)[number]) =>
    contrast.find(
      (r) =>
        r.theme === "dark" &&
        r.fg === row.fg &&
        r.bg === row.bg &&
        r.what === row.what,
    )?.ratio;
  const cell = (ratio: number | undefined, min: number) =>
    ratio === undefined
      ? "Not used"
      : `${ratio.toFixed(2)} ${ratio >= min ? "Pass" : "Fail"}`;
  return (
    <TableWrap label="Contrast of every pair in use">
      <Table compact>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Pair</TableHeaderCell>
            <TableHeaderCell>Used for</TableHeaderCell>
            <TableHeaderCell numeric>Needs</TableHeaderCell>
            <TableHeaderCell numeric>Light</TableHeaderCell>
            <TableHeaderCell numeric>Dark</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={`${r.fg} ${r.bg} ${r.what}`}>
              <TableCell>
                {r.fg} on {r.bg}
              </TableCell>
              <TableCell>{r.what}</TableCell>
              <TableCell numeric>{r.min}</TableCell>
              <TableCell numeric>{cell(r.ratio, r.min)}</TableCell>
              <TableCell numeric>{cell(dark(r), r.min)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrap>
  );
}

const both = (v: string | { light: string; dark: string }) =>
  typeof v === "string"
    ? v
    : v.light === v.dark
      ? v.light
      : `${v.light} · ${v.dark} in dark`;

/** Where a token differs from the approved reference, and why. */
export function Changes() {
  if (changes.length === 0)
    return (
      <p className="font-sans text-md text-muted">There are none today.</p>
    );
  return (
    <TableWrap label="Differences from the approved reference">
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Token</TableHeaderCell>
            <TableHeaderCell>Approved</TableHeaderCell>
            <TableHeaderCell>Now</TableHeaderCell>
            <TableHeaderCell>Why</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {changes.map((c) => (
            <TableRow key={c.name}>
              <TableCell main>{c.name}</TableCell>
              <TableCell className="whitespace-normal">
                {c.from ? both(c.from) : "Not there"}
              </TableCell>
              <TableCell className="whitespace-normal">{both(c.to)}</TableCell>
              <TableCell className="min-w-popover-width whitespace-normal">
                {c.why}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrap>
  );
}
