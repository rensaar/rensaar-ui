// Shared by the Foundations pages: tokens, their values and their Tailwind
// names, read from the generated files so a page can't drift from the source.
import * as generated from "@rensaar/tokens";
import tokensCss from "@rensaar/tokens/tokens.css?raw";
import themeCss from "@rensaar/ui/theme.css?raw";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
} from "@rensaar/ui";
import type { ReactNode } from "react";

export type TokenName = keyof typeof generated.tokenInfo;

export const info: Record<
  TokenName,
  { tier: string; family: string; usage: string }
> = generated.tokenInfo;

const themed: Record<string, Record<string, string>>[] = [
  generated.color,
  generated.shadow,
];
const plain: Record<string, string>[] = [
  generated.typography,
  generated.space,
  generated.radius,
  generated.size,
  generated.layout,
  generated.component,
  generated.duration,
  generated.easing,
  generated.zIndex,
  generated.breakpoint,
  generated.fontFamily,
];

export function valueOf(name: string): { light: string; dark: string } {
  for (const t of themed) {
    const light = t.light?.[name];
    if (light !== undefined) return { light, dark: t.dark?.[name] ?? light };
  }
  for (const t of plain) {
    const value = t[name];
    if (value !== undefined) return { light: value, dark: value };
  }
  // The ramps are not exported to TypeScript, so that nobody uses them.
  const raw = new RegExp(`^ *--rw-${name}: ([^;]+);$`, "m").exec(tokensCss);
  if (raw?.[1]) return { light: raw[1], dark: raw[1] };
  throw new Error(`${name} is not a token`);
}

/** Theme keys by the prefix their utilities take, most specific first. */
const NAMESPACES = [
  ["background-color", "bg"],
  ["text-color", "text"],
  ["border-color", "border"],
  ["color", "bg"],
  ["radius", "rounded"],
  ["shadow", "shadow"],
  ["container", "max-w"],
  ["transition-duration", "duration"],
  ["ease", "ease"],
  ["spacing", "p"],
] as const;

/** The utility a token is used by, such as `bg-subtle`, from theme.css. */
export function utilityFor(name: string, prefix?: string): string | undefined {
  const keys = [
    ...themeCss.matchAll(
      new RegExp(`^ *--([\\w-]+): var\\(--rw-${name}\\);$`, "gm"),
    ),
  ].map((m) => m[1] ?? "");
  for (const [namespace, p] of NAMESPACES) {
    const key = keys.find((k) => k.startsWith(`${namespace}-`));
    if (key)
      return `${prefix ?? p}-${key.slice(namespace.length + 1).replace("_", ".")}`;
  }
  return undefined;
}

/** Every token of a family or tier, in the order of the source. */
export const tokensWhere = (
  test: (name: TokenName, i: (typeof info)[TokenName]) => boolean,
): TokenName[] =>
  (Object.keys(info) as TokenName[]).filter((n) => test(n, info[n]));

export const cssVar = (name: string): string => `var(--rw-${name})`;

/** Tokens with their utility, value, use and, where it helps, a sample. */
export function TokenTable({
  label,
  names,
  prefix,
  sample,
}: {
  label: string;
  names: readonly TokenName[];
  /** For sizes, which fit many utilities: the one to show, such as `h`. */
  prefix?: string;
  sample?: (name: TokenName) => ReactNode;
}) {
  return (
    <TableWrap label={label}>
      <Table>
        <TableHead>
          <TableRow>
            {sample && <TableHeaderCell>Sample</TableHeaderCell>}
            <TableHeaderCell>Token</TableHeaderCell>
            <TableHeaderCell>Utility</TableHeaderCell>
            <TableHeaderCell>Value</TableHeaderCell>
            <TableHeaderCell>Use</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {names.map((name) => {
            const { light, dark } = valueOf(name);
            const utility = utilityFor(name, prefix);
            return (
              <TableRow key={name}>
                {sample && <TableCell>{sample(name)}</TableCell>}
                <TableCell main className="whitespace-nowrap">
                  {name}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {utility && <code>{utility}</code>}
                </TableCell>
                <TableCell>
                  {light}
                  {dark !== light && (
                    <span className="block text-muted">{dark} in dark</span>
                  )}
                </TableCell>
                <TableCell className="min-w-popover-width whitespace-normal">
                  {info[name].usage}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableWrap>
  );
}
