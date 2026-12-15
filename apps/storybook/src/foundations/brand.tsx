import ink from "@rensaar/tokens/brand-mark/sun-mark-ink.svg";
import paper from "@rensaar/tokens/brand-mark/sun-mark-paper.svg";
import steelLight from "@rensaar/tokens/brand-mark/sun-mark-steel-light.svg";
import steel from "@rensaar/tokens/brand-mark/sun-mark-steel.svg";
import { Button, Icon, Input, Logo } from "@rensaar/ui";
import {
  Check,
  ChevronDown,
  Download,
  FileText,
  Info,
  Plus,
  Search,
  Settings,
  Trash2,
  TriangleAlert,
  X,
  Zap,
} from "lucide-react";

export const Lockup = () => (
  <div className="flex flex-wrap items-center gap-10">
    <Logo name="SolarLayout" />
    <Logo name="Rensaar" size="lg" />
  </div>
);

const files = [
  [steel, "sun-mark-steel.svg", "On light grounds", "light", "bg-default"],
  [steelLight, "sun-mark-steel-light.svg", "On dark", "dark", "bg-default"],
  [ink, "sun-mark-ink.svg", "One colour, on light", "light", "bg-default"],
  [paper, "sun-mark-paper.svg", "One colour, on dark", "dark", "bg-default"],
] as const;

export const MarkFiles = () => (
  <ul className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
    {files.map(([src, name, use, theme, ground]) => (
      <li key={name}>
        <div
          data-theme={theme}
          className={`mb-2 grid h-24 place-items-center rounded-md border ${ground}`}
        >
          <img src={src} alt="" className="size-icon-3xl" />
        </div>
        <code>{name}</code>
        <p className="text-sm text-muted">{use}</p>
      </li>
    ))}
  </ul>
);

const icons = {
  Check,
  ChevronDown,
  Download,
  FileText,
  Info,
  Plus,
  Search,
  Settings,
  Trash2,
  TriangleAlert,
  X,
  Zap,
};

export const IconSet = () => (
  <ul className="grid grid-cols-2 gap-4 tablet:grid-cols-4 desktop:grid-cols-6">
    {Object.entries(icons).map(([name, icon]) => (
      <li key={name} className="flex items-center gap-2">
        <Icon icon={icon} size="lg" />
        {name}
      </li>
    ))}
  </ul>
);

export const States = () => (
  <div className="flex flex-col items-start gap-6">
    <p>
      Press Tab to move the focus ring along these controls. Select this
      sentence to see the selection colour.
    </p>
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Export layout</Button>
      <Button>Share</Button>
      <a href="#states">View the report</a>
      <Input aria-label="Project" defaultValue="Pavagada Phase 2" />
      <Input aria-label="Capacity" aria-invalid defaultValue="-12" />
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" disabled>
        Export layout
      </Button>
      <Button disabled>Share</Button>
      <Input aria-label="Locked project" disabled defaultValue="Locked" />
    </div>
  </div>
);
