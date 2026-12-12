// Type foundations: every text style from tokens.json, set with its theme
// utility. Tailwind only sees whole class names, so the map is literal.
import { fontFamily, textStyle, type TextStyleName } from "@rensaar/tokens";

const classes: Record<TextStyleName, string> = {
  "heading-1": "font-heading text-heading-1",
  "heading-2": "font-heading text-heading-2",
  "heading-3": "font-heading text-heading-3",
  "heading-4": "font-heading text-heading-4",
  "heading-5": "font-heading text-heading-5",
  "heading-6": "font-heading text-heading-6 uppercase",
  "brand-nav": "font-heading text-brand-nav",
  "title-card": "font-heading text-title-card",
  "button-label": "font-heading text-button-label",
  "heading-1-tablet": "font-heading text-heading-1-tablet",
  "heading-2-tablet": "font-heading text-heading-2-tablet",
  "heading-3-tablet": "font-heading text-heading-3-tablet",
  "heading-4-tablet": "font-heading text-heading-4-tablet",
  "heading-1-mobile": "font-heading text-heading-1-mobile",
  "heading-2-mobile": "font-heading text-heading-2-mobile",
  "heading-3-mobile": "font-heading text-heading-3-mobile",
  "heading-4-mobile": "font-heading text-heading-4-mobile",
  "body-lg": "font-body text-body-lg",
  body: "font-body text-body",
  "body-sm": "font-body text-body-sm",
  "input-text": "font-body text-input-text",
  "input-text-touch": "font-body text-input-text-touch",
  "field-label": "font-body text-field-label",
  hint: "font-body text-hint",
  "label-step": "font-body text-label-step",
  caption: "font-body text-caption",
  "table-head": "font-body text-table-head uppercase",
  kicker: "font-body text-kicker uppercase",
  data: "font-dense text-data",
  "data-strong": "font-dense text-data-strong",
  "data-label": "font-dense text-data-label",
  code: "font-mono text-code",
  "code-block": "font-mono text-code-block",
};

const sample: Partial<Record<TextStyleName, string>> = {
  data: "₹ 4,82,500",
  "data-strong": "₹ 4,82,500",
  code: "pnpm sync:design-system",
  "code-block": '@import "@rensaar/ui/theme.css";',
};

export function TypeScale() {
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {(Object.keys(textStyle) as TextStyleName[]).map((name) => {
        const s: {
          fontSize: string;
          lineHeight: number;
          fontWeight: number;
          letterSpacing?: string;
        } = textStyle[name];
        return (
          <li
            key={name}
            className="grid grid-cols-1 gap-1 border-b border-divider pb-3 tablet:grid-cols-3"
          >
            <p className="m-0 text-caption text-muted">
              <span className="font-mono text-code text-ink">text-{name}</span>
              <br />
              {s.fontSize} / {s.lineHeight} · {s.fontWeight}
              {s.letterSpacing ? ` · ${s.letterSpacing}` : ""}
            </p>
            <p className={`m-0 tablet:col-span-2 ${classes[name]}`}>
              {sample[name] ?? "Layout 4B: 48 strings, 2.4 MWp"}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function Families() {
  const families: { key: keyof typeof fontFamily; cls: string; use: string }[] =
    [
      {
        key: "heading",
        cls: "font-heading font-semibold",
        use: "Headings, titles, button labels",
      },
      { key: "body", cls: "font-body", use: "Body copy and interface text" },
      {
        key: "dense",
        cls: "font-dense",
        use: "Figures, tables, dashboards, invoices",
      },
      {
        key: "mono",
        cls: "font-mono",
        use: "Code, IDs, keys and commands only",
      },
    ];
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 tablet:grid-cols-2">
      {families.map((f) => (
        <li key={f.key} className="border border-divider p-4">
          <p className={`m-0 text-heading-3 ${f.cls}`}>Aa ₹ 4,82,500 हिन्दी</p>
          <p className="m-0 font-mono text-code">font-{f.key}</p>
          <p className="m-0 text-body-sm">{f.use}</p>
          <p className="m-0 text-caption text-muted">{fontFamily[f.key]}</p>
        </li>
      ))}
    </ul>
  );
}
