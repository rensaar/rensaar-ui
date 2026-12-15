import { layout } from "@rensaar/tokens";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
} from "@rensaar/ui";
import { cssVar, TokenTable, tokensWhere, valueOf } from "./tokens";

const family = (f: string) => tokensWhere((_, i) => i.family === f);

const Bar = ({ name }: { name: string }) => (
  <span
    aria-hidden="true"
    className="block h-3 rounded-xs bg-brand"
    style={{ width: cssVar(name) }}
  />
);
const Square = ({ name }: { name: string }) => (
  <span
    aria-hidden="true"
    className="block rounded-xs bg-brand-subtle shadow-hairline-strong"
    style={{ width: cssVar(name), height: cssVar(name) }}
  />
);

export const SpacingScale = () => (
  <TokenTable
    label="Spacing"
    names={family("spacing")}
    sample={(name) => <Bar name={name} />}
  />
);

export const RadiusScale = () => (
  <TokenTable
    label="Radius"
    names={family("radius")}
    sample={(name) => (
      <span
        aria-hidden="true"
        className="block h-control-xl w-avatar-2xl border border-strong bg-brand-subtle"
        style={{ borderRadius: cssVar(name) }}
      />
    )}
  />
);

export const SizeScale = ({ of }: { of: "control" | "icon" | "avatar" }) => (
  <TokenTable
    label={`${of} sizes`}
    names={family("size").filter((n) => n.startsWith(`${of}-`))}
    prefix={of === "control" ? "h" : "size"}
    sample={(name) => <Square name={name} />}
  />
);

export const TargetSizes = () => (
  <TokenTable
    label="Target sizes"
    names={family("size").filter((n) => n.startsWith("target-"))}
    prefix="min-h"
    sample={(name) => <Square name={name} />}
  />
);

export const LayoutSizes = () => (
  <TokenTable
    label="Layout sizes"
    names={family("layout").filter(
      (n) => !/^(?:grid|page)-/.test(n) && !n.startsWith("container-marketing"),
    )}
    prefix="max-w"
  />
);

export function Viewports() {
  const rows = [
    ["Mobile", `Below ${valueOf("bp-tablet").light}`, "mobile", "None"],
    ["Tablet", `From ${valueOf("bp-tablet").light}`, "tablet", "tablet:"],
    ["Desktop", `From ${valueOf("bp-desktop").light}`, "desktop", "desktop:"],
  ] as const;
  return (
    <TableWrap label="Viewports">
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Viewport</TableHeaderCell>
            <TableHeaderCell>Width</TableHeaderCell>
            <TableHeaderCell>Prefix</TableHeaderCell>
            <TableHeaderCell numeric>Columns</TableHeaderCell>
            <TableHeaderCell numeric>Gutter</TableHeaderCell>
            <TableHeaderCell numeric>Margin</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map(([name, width, key, prefix]) => (
            <TableRow key={key}>
              <TableCell main>{name}</TableCell>
              <TableCell>{width}</TableCell>
              <TableCell>
                {prefix === "None" ? prefix : <code>{prefix}</code>}
              </TableCell>
              <TableCell numeric>{layout[`grid-columns-${key}`]}</TableCell>
              <TableCell numeric>{layout[`grid-gutter-${key}`]}</TableCell>
              <TableCell numeric>{layout[`page-margin-${key}`]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrap>
  );
}
