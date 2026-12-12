// Sun mark, icons and interaction states.
import ink from "@rensaar/tokens/brand-mark/sun-mark-ink.svg";
import paper from "@rensaar/tokens/brand-mark/sun-mark-paper.svg";
import steel from "@rensaar/tokens/brand-mark/sun-mark-steel.svg";
import steelLight from "@rensaar/tokens/brand-mark/sun-mark-steel-light.svg";
import { Corners } from "./layout";
import referencePhoto from "@rensaar/tokens/photography/reference-photo.jpg";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Download,
  FileText,
  Info,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";

/** The lockup: disc 0.8× the name, gap 0.45×, Barlow Condensed 600. */
export function Lockup() {
  return (
    <p className="m-0 inline-flex items-center font-heading text-heading-2 font-semibold">
      <span
        aria-hidden="true"
        className="inline-block shrink-0 rounded-full bg-accent"
        style={{ width: "0.8em", height: "0.8em", marginRight: "0.45em" }}
      />
      Rensaar
    </p>
  );
}

export function MarkFiles() {
  const files = [
    {
      src: steel,
      name: "sun-mark-steel.svg",
      use: "Steel, on light grounds",
      theme: "light",
      ground: "bg-bg",
    },
    {
      src: steelLight,
      name: "sun-mark-steel-light.svg",
      use: "Light steel, on dark grounds",
      theme: "dark",
      ground: "bg-bg",
    },
    {
      src: ink,
      name: "sun-mark-ink.svg",
      use: "Ink, for one-colour print",
      theme: "light",
      ground: "bg-bg",
    },
    {
      src: paper,
      name: "sun-mark-paper.svg",
      use: "Paper, reversed out of photos and steel fields",
      theme: "light",
      ground: "bg-accent-900",
    },
  ];
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 tablet:grid-cols-2 desktop:grid-cols-4">
      {files.map((f) => (
        <li key={f.name} className="flex flex-col gap-2">
          <div
            data-theme={f.theme}
            className={`flex h-touch items-center justify-center border border-divider p-8 ${f.ground}`}
          >
            <img
              src={f.src}
              alt={`Sun mark, ${f.use.toLowerCase()}`}
              className="size-8"
            />
          </div>
          <p className="m-0 font-mono text-code">{f.name}</p>
          <p className="m-0 text-caption text-muted">{f.use}</p>
        </li>
      ))}
    </ul>
  );
}

const icons = [
  ["Search", Search],
  ["Settings", Settings],
  ["Download", Download],
  ["FileText", FileText],
  ["Check", Check],
  ["X", X],
  ["Info", Info],
  ["AlertTriangle", AlertTriangle],
  ["ChevronRight", ChevronRight],
  ["Sun", Sun],
] as const;

export function IconSet() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 tablet:grid-cols-5">
      {icons.map(([name, Icon]) => (
        <li key={name} className="flex items-center gap-2 text-ink">
          <Icon aria-hidden="true" strokeWidth={1.5} />
          <span className="font-mono text-code">{name}</span>
        </li>
      ))}
    </ul>
  );
}

/** States as the design system defines them, shown as labelled samples. */
export function States() {
  const fills = [
    ["Primary, rest", "bg-accent text-bg"],
    ["Primary, hover: accent-700", "bg-accent-700 text-bg"],
    ["Primary, pressed: accent-800", "bg-accent-800 text-bg"],
    ["Ghost, hover: accent-100", "bg-accent-100 text-accent"],
    [
      "Ghost, pressed: accent-100, text accent-700",
      "bg-accent-100 text-accent-700",
    ],
  ];
  return (
    <div className="flex flex-col gap-6">
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 tablet:grid-cols-2 desktop:grid-cols-3">
        {fills.map(([label, cls]) => (
          <li
            key={label}
            className={`flex min-h-touch items-center px-4 font-heading text-button-label ${cls ?? ""}`}
          >
            {label}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-6">
        <a
          href="#focus-sample"
          id="focus-sample"
          className="text-accent underline"
        >
          Tab to this link to see the focus ring
        </a>
        <span className="p-1 outline-2 outline-offset-2 outline-accent outline-solid">
          Focus ring: 2px accent, offset 2px
        </span>
        <button
          type="button"
          disabled
          className="min-h-touch border border-control px-4 font-heading text-button-label"
        >
          Disabled: 45% opacity
        </button>
      </div>
      <p className="m-0 text-body">
        Select this sentence to see the{" "}
        <span className="font-mono text-code">::selection</span> tint.
      </p>
    </div>
  );
}

/**
 * The reference photograph through the duotone treatment, inside a blueprint
 * frame: the design system's bundle.css lays the accent over the photo with
 * mix-blend-mode: color, so it re-colours with the theme. Docs-only; the
 * Duotone / Figure component arrives in Phase 4.
 */
export function DuotonePhoto() {
  return (
    <figure className="m-0 max-w-tablet p-3">
      <div className="relative border border-divider">
        <div className="relative overflow-hidden">
          <img
            src={referencePhoto}
            alt="A hydroelectric dam with its spillway, a switchyard and transmission towers in front, and a reservoir and hills behind"
            className="block h-auto w-full"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-accent mix-blend-color"
          />
        </div>
        <Corners />
      </div>
      <figcaption className="mt-3 text-caption text-muted">
        The design system's reference photograph, duotoned and framed.
      </figcaption>
    </figure>
  );
}
