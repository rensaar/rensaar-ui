import { fontFamily, textStyle, type TextStyleName } from "@rensaar/tokens";
import { Card, CardBody, Heading } from "@rensaar/ui";

// Tailwind only generates class names it can read whole, so they are listed.
const classes: Record<TextStyleName, string> = {
  "display-3xl": "font-display text-display-3xl",
  "display-2xl": "font-display text-display-2xl",
  "display-xl": "font-display text-display-xl",
  "display-lg": "font-display text-display-lg",
  "display-md": "font-display text-display-md",
  "display-sm": "font-display text-display-sm",
  eyebrow: "font-display text-eyebrow",
  lead: "max-w-lead font-display text-lead",
  "heading-1": "text-heading-1",
  "heading-1-tablet": "text-heading-1-tablet",
  "heading-1-mobile": "text-heading-1-mobile",
  "heading-2": "text-heading-2",
  "heading-2-mobile": "text-heading-2-mobile",
  "heading-3": "text-heading-3",
  "heading-4": "text-heading-4",
  "text-xl": "text-xl",
  "text-lg": "text-lg",
  "text-md": "text-md",
  "text-md-strong": "text-md-strong",
  "text-sm": "text-sm",
  "text-xs": "text-xs",
  "text-2xs": "text-2xs",
  "field-label": "text-field-label",
  "section-label": "text-section-label",
  "input-text": "text-input-text",
  "input-text-touch": "text-input-text-touch",
  "table-head": "text-table-head",
  "figure-xl": "text-figure-xl tabular-nums",
  "figure-lg": "text-figure-lg tabular-nums",
  figure: "text-figure tabular-nums",
  code: "font-mono text-code",
};

const names = Object.keys(textStyle) as TextStyleName[];
const groups = [...new Set(names.map((n) => textStyle[n].group))];

export function TypeScale() {
  return (
    <div className="flex flex-col gap-10">
      {groups.map((group) => (
        <section key={group}>
          <Heading level={2} size={3}>
            {group}
          </Heading>
          <ul className="mt-3 divide-y divide-default border-y">
            {names
              .filter((n) => textStyle[n].group === group)
              .map((name) => {
                const s = textStyle[name];
                return (
                  <li key={name} className="flex flex-col gap-2 py-4">
                    <p className={`wrap-anywhere text-strong ${classes[name]}`}>
                      {s.sample}
                    </p>
                    <p className="font-sans text-sm text-muted">
                      <code>text-{name.replace(/^text-/, "")}</code> ·{" "}
                      {s.fontSize} / {s.lineHeight} · {s.fontWeight} · {s.usage}
                    </p>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

const families: {
  key: keyof typeof fontFamily;
  cls: string;
  use: string;
}[] = [
  { key: "font-sans", cls: "font-sans", use: "The app: everything" },
  {
    key: "font-display",
    cls: "font-display",
    use: "Marketing headlines, at Inter's Display optical size",
  },
  {
    key: "font-mono",
    cls: "font-mono",
    use: "Code, IDs, keys and file names. Never figures or prose",
  },
];

export function Families() {
  return (
    <div className="grid gap-4 desktop:grid-cols-3">
      {families.map((f) => (
        <Card key={f.key}>
          <CardBody>
            <p className={`mb-3 text-3xl text-strong ${f.cls}`}>
              Aa ₹ 4,82,500 हिन्दी
            </p>
            <code>{f.cls}</code>
            <p>{f.use}</p>
            <p className="text-sm text-muted">{fontFamily[f.key]}</p>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
