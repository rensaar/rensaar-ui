import {
  Checkbox,
  Badge,
  Button,
  Card,
  CardBody,
  Icon,
  Input,
  Segment,
  SegmentedControl,
} from "@rensaar/ui";
import { Copy, Pencil, Plus, RotateCw } from "lucide-react";
import { useState } from "react";
import { TokenTable, tokensWhere, valueOf } from "./tokens";

// In dark, a higher surface is also a lighter one.
const LEVELS = [
  ["shadow-xs", "Cards at rest", "bg-surface shadow-xs"],
  ["shadow-sm", "Raised panels", "bg-surface shadow-sm"],
  ["shadow-md", "Popovers, hover", "bg-surface-raised-1 shadow-md"],
  ["shadow-lg", "Menus, toasts", "bg-surface-raised shadow-lg"],
  ["shadow-xl", "Dialogs, sheets", "bg-surface-overlay shadow-xl"],
  ["shadow-2xl", "Marketing media", "bg-surface-overlay shadow-2xl"],
] as const;

export function Levels() {
  return (
    <ol className="grid gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
      {LEVELS.map(([name, use, cls], i) => (
        <li
          key={name}
          className={`flex h-24 flex-col justify-end rounded-md p-3 ${cls}`}
        >
          <span className="font-semibold text-strong">Level {i + 1}</span>
          <span className="text-xs text-muted">
            {use} · {name}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Rings outside a floating surface's edge: something changed, or is wrong. */
export function RingSamples() {
  const [run, setRun] = useState(0);
  const surface =
    "absolute inset-x-0 top-0 rounded-md bg-surface p-3 text-strong";
  return (
    <div className="flex flex-col items-start gap-4">
      <Button
        size="sm"
        onClick={() => {
          setRun(run + 1);
        }}
      >
        <Icon icon={RotateCw} />
        Replay
      </Button>
      <div className="grid w-full gap-6 tablet:grid-cols-2">
        <div className="relative h-16">
          <div
            key={run}
            className={`${surface} casing-edge attention-ring animate-dialog motion-reduce:animation-fade-only`}
          >
            Something changed
          </div>
        </div>
        <div className="relative h-16">
          <div className={`${surface} casing-edge danger-ring`}>
            Something is wrong
          </div>
        </div>
      </div>
    </div>
  );
}

export function Controls() {
  const item = "flex flex-col items-start gap-1.5";
  const label = "text-xs text-muted";
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className={item}>
        <span className={label}>Raised, filled</span>
        <Button variant="primary" size="lg">
          Export layout
        </Button>
      </div>
      <div className={item}>
        <span className={label}>Raised, secondary</span>
        <Button size="lg">Share</Button>
      </div>
      <div className={item}>
        <span className={label}>Recessed</span>
        <Checkbox>Show module rows</Checkbox>
      </div>
      <div className={item}>
        <label htmlFor="depth-capacity" className={label}>
          Lifted, soft edge
        </label>
        <Input id="depth-capacity" defaultValue="50.04" />
      </div>
      <div className={item}>
        <span className={label}>Track and thumb</span>
        <SegmentedControl label="View" defaultValue="map">
          <Segment value="map">Map</Segment>
          <Segment value="layout">Layout</Segment>
        </SegmentedControl>
      </div>
    </div>
  );
}

export const ShadowTokens = () => (
  <TokenTable
    label="Shadows"
    names={tokensWhere((_, i) => i.family === "shadow")}
  />
);

const ROWS = [
  ["Pavagada Phase 2", "success", "Exported"],
  ["Bhadla Block C", "warning", "In review"],
  ["Kurnool Ultra Mega", "neutral", "Draft"],
  ["Charanka BESS", "danger", "Failed"],
  ["Rewa Solar Park", "success", "Exported"],
] as const;

export function GlassDemo() {
  const menuItem =
    "flex h-menu-item-height items-center gap-2 rounded-sm px-2 text-default";
  return (
    <div className="grid gap-4 desktop:grid-cols-2">
      <section
        aria-label="Glass bar"
        tabIndex={0}
        className="h-dialog-width-sm overflow-auto rounded-lg border"
      >
        <div className="sticky top-0 z-sticky flex h-topbar-height items-center justify-between glass px-4">
          <span className="font-semibold text-strong">Projects</span>
          <Button variant="primary" size="sm">
            <Icon icon={Plus} />
            New
          </Button>
        </div>
        <ul className="divide-y divide-default px-4">
          {[...ROWS, ...ROWS, ...ROWS].map(([name, tone, status], i) => (
            <li key={i} className="flex items-center justify-between py-3">
              {name} <Badge tone={tone}>{status}</Badge>
            </li>
          ))}
        </ul>
      </section>
      <div className="relative flex h-dialog-width-sm flex-col gap-6 overflow-hidden rounded-lg border bg-brand-subtle p-3">
        <div className="flex h-12 items-center justify-between rounded-md glass-float px-3">
          <span className="font-semibold text-strong">SolarLayout</span>
          <Button variant="primary" size="sm">
            Start free
          </Button>
        </div>
        <div className="self-end rounded-md border border-glass glass-strong p-1 shadow-lg">
          <div className={menuItem}>
            <Icon icon={Pencil} />
            Rename
          </div>
          <div className={menuItem}>
            <Icon icon={Copy} />
            Duplicate
          </div>
        </div>
      </div>
    </div>
  );
}

const ANIMATIONS = [
  ["animate-menu", "Menus and popovers", "animate-menu"],
  ["animate-dialog", "Dialogs", "animate-dialog"],
  ["animate-toast", "Toasts", "animate-toast"],
  ["animate-drawer", "Drawers", "animate-drawer"],
  ["animate-sheet", "Sheets on phones", "animate-sheet"],
  ["animate-fade", "Backdrops", "animate-fade"],
] as const;

export function MotionDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-start gap-4">
      <Button
        size="sm"
        onClick={() => {
          setRun(run + 1);
        }}
      >
        <Icon icon={RotateCw} />
        Replay
      </Button>
      <ul
        key={run}
        className="grid w-full gap-4 overflow-hidden p-1 tablet:grid-cols-2 desktop:grid-cols-3"
      >
        {ANIMATIONS.map(([name, use, cls]) => (
          <li
            key={name}
            className={`rounded-md border bg-surface-overlay p-3 shadow-lg motion-reduce:animation-fade-only ${cls}`}
          >
            <span className="block font-semibold text-strong">{use}</span>
            <code>{name}</code>
          </li>
        ))}
      </ul>
      <Card interactive asChild>
        <a href="#lift">
          <CardBody>
            <span className="block font-semibold text-strong">Hover me</span>
            An interactive card lifts and gains depth.
          </CardBody>
        </a>
      </Card>
    </div>
  );
}

const durations = tokensWhere((_, i) => i.family === "duration");
const ms = (name: string) => Number.parseFloat(valueOf(name).light);
const longest = Math.max(...durations.map(ms));

export const Durations = () => (
  <TokenTable
    label="Durations"
    names={durations}
    sample={(name) => (
      <span
        aria-hidden="true"
        className="block h-2 w-avatar-3xl rounded-full bg-muted"
      >
        <span
          className="block h-full rounded-full bg-brand"
          style={{ width: `${String((ms(name) / longest) * 100)}%` }}
        />
      </span>
    )}
  />
);

export const Easings = () => (
  <TokenTable
    label="Easing"
    names={tokensWhere((_, i) => i.family === "easing")}
  />
);
