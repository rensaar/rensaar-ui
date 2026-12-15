import { type ReactNode, useState } from "react";
import {
  Badge,
  Button,
  type CanvasLayer,
  CanvasToolbar,
  type CanvasToolbarProps,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Field,
  Icon,
  Inspector,
  InspectorFields,
  InspectorFooter,
  InspectorHeader,
  type InspectorProps,
  InspectorSection,
  LayerPanel,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NumberInput,
  Select,
  ZoomControls,
} from "@rensaar/ui";
import {
  Ban,
  Copy,
  Ellipsis,
  Hand,
  MousePointer2,
  PenTool,
  Redo2,
  Route,
  Ruler,
  Square,
  SquareDashed,
  Trash2,
  Type,
  Undo2,
  Zap,
} from "lucide-react";
import { LAYERS } from "./plan-drawing";

/** The editor's tools, working. */
export function DemoToolbar(props: Partial<CanvasToolbarProps>) {
  const [tool, setTool] = useState("select");
  return (
    <CanvasToolbar
      value={tool}
      onValueChange={setTool}
      groups={[
        {
          label: "Navigate",
          tools: [
            {
              value: "select",
              label: "Select",
              icon: MousePointer2,
              shortcut: "V",
            },
            { value: "pan", label: "Pan", icon: Hand, shortcut: "H" },
          ],
        },
        {
          label: "Draw",
          fold: true,
          tools: [
            {
              value: "boundary",
              label: "Draw boundary",
              icon: PenTool,
              shortcut: "B",
            },
            {
              value: "block",
              label: "Place block",
              icon: SquareDashed,
              shortcut: "K",
              variants: [
                {
                  value: "block-string",
                  label: "String inverter block",
                  icon: SquareDashed,
                },
                {
                  value: "block-central",
                  label: "Central inverter block",
                  icon: Square,
                },
              ],
            },
            {
              value: "zone",
              label: "Exclusion zone",
              icon: Ban,
              shortcut: "E",
            },
            {
              value: "cable",
              label: "Route cable",
              icon: Route,
              shortcut: "C",
            },
          ],
        },
        {
          label: "Annotate",
          fold: true,
          tools: [
            {
              value: "measure",
              label: "Measure",
              icon: Ruler,
              shortcut: "M",
              variants: [
                {
                  value: "measure-distance",
                  label: "Measure distance",
                  icon: Ruler,
                },
                {
                  value: "measure-area",
                  label: "Measure area",
                  icon: SquareDashed,
                },
              ],
            },
            { value: "note", label: "Note", icon: Type, shortcut: "T" },
          ],
        },
      ]}
      actions={[
        {
          label: "Undo",
          icon: Undo2,
          shortcut: "⌘Z",
          onSelect: () => undefined,
        },
        {
          label: "Redo",
          icon: Redo2,
          shortcut: "⇧⌘Z",
          onSelect: () => undefined,
          disabled: true,
          wideOnly: true,
        },
      ]}
      {...props}
    />
  );
}

/** Zoom, working. */
export function DemoZoom({ start = 100 }: { start?: number }) {
  const [zoom, setZoom] = useState(start);
  return (
    <ZoomControls
      value={zoom}
      min={25}
      max={400}
      onValueChange={setZoom}
      onZoomIn={() => {
        setZoom((z) => Math.min(400, z * 1.25));
      }}
      onZoomOut={() => {
        setZoom((z) => Math.max(25, z / 1.25));
      }}
      onFit={() => {
        setZoom(100);
      }}
      onFitSelection={() => {
        setZoom(200);
      }}
    />
  );
}

const change = (
  layers: CanvasLayer[],
  id: string,
  to: Partial<CanvasLayer>,
): CanvasLayer[] =>
  layers.map((l) => ({
    ...l,
    ...(l.id === id ? to : {}),
    children: l.children && change(l.children, id, to),
  }));

const reorder = (
  layers: CanvasLayer[],
  id: string,
  target: string,
  place: "before" | "after",
): CanvasLayer[] => {
  const moved = layers.find((l) => l.id === id);
  if (!moved)
    return layers.map((l) => ({
      ...l,
      children: l.children && reorder(l.children, id, target, place),
    }));
  const rest = layers.filter((l) => l.id !== id);
  const at =
    rest.findIndex((l) => l.id === target) + (place === "after" ? 1 : 0);
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
};

export function useDemoLayers() {
  const [layers, setLayers] = useState(LAYERS);
  const [selected, setSelected] = useState(["b7"]);
  return { layers, setLayers, selected, setSelected };
}

interface DemoLayersProps {
  className?: string;
  /** Shared, when the layers show in two places. */
  state?: ReturnType<typeof useDemoLayers>;
  /** A drawer's close button. */
  close?: ReactNode;
}

/** The layers, with everything working. */
export function DemoLayers({ className, state, close }: DemoLayersProps) {
  const own = useDemoLayers();
  const { layers, setLayers, selected, setSelected } = state ?? own;
  return (
    <LayerPanel
      className={className}
      layers={layers}
      selectedIds={selected}
      onSelectedChange={setSelected}
      defaultExpandedIds={["blocks", "b"]}
      onHiddenChange={(id, hidden) => {
        setLayers((l) => change(l, id, { hidden }));
      }}
      onLockedChange={(id, locked) => {
        setLayers((l) => change(l, id, { locked }));
      }}
      onRename={(id, name) => {
        setLayers((l) => change(l, id, { name }));
      }}
      onMove={(id, target, place) => {
        setLayers((l) => reorder(l, id, target, place));
      }}
      onAdd={() => undefined}
      actions={
        <>
          <MoreMenu label="Layer options" items={["Show all layers"]} />
          {close}
        </>
      }
    />
  );
}

export function MoreMenu({ label, items }: { label: string; items: string[] }) {
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button variant="ghost" size="sm" iconOnly aria-label={label}>
          <Icon icon={Ellipsis} />
        </Button>
      </MenuTrigger>
      <MenuContent>
        {items.map((item) => (
          <MenuItem key={item}>{item}</MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

export const InspectorButtons = () => (
  <InspectorFooter>
    <Button size="sm">
      <Icon icon={Copy} />
      Duplicate
    </Button>
    <Button variant="ghost" size="sm">
      <Icon icon={Trash2} />
      Delete
    </Button>
  </InspectorFooter>
);

/** One inverter's properties. */
export function DemoInspector(props: InspectorProps) {
  return (
    <Inspector {...props}>
      <InspectorHeader
        icon={Zap}
        color="chart-4"
        title="Inverter B-07"
        description="Central inverter · Block B"
        actions={
          <MoreMenu label="More actions" items={["Zoom to it", "Replace…"]} />
        }
      />
      <InspectorSection title="Position">
        <InspectorFields>
          <Field label="X">
            <NumberInput size="sm" defaultValue={412.6} step={0.1} unit="m" />
          </Field>
          <Field label="Y">
            <NumberInput size="sm" defaultValue={188.2} step={0.1} unit="m" />
          </Field>
          <Field label="Rotation">
            <NumberInput size="sm" defaultValue={0} unit="°" />
          </Field>
          <Field label="Pad">
            <NumberInput
              size="sm"
              defaultValue={6}
              step={0.5}
              fractionDigits={1}
              unit="m"
            />
          </Field>
        </InspectorFields>
      </InspectorSection>
      <InspectorSection title="Electrical">
        <Field label="Model">
          <Select size="sm">
            <option>SG3125HV-30 · 3.125 MVA</option>
            <option>SG4400UD-MV · 4.4 MVA</option>
          </Select>
        </Field>
        <DescriptionList size="sm">
          <DescriptionItem>
            <DescriptionTerm>DC/AC ratio</DescriptionTerm>
            <DescriptionDetails numeric>1.24</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Strings</DescriptionTerm>
            <DescriptionDetails numeric>468</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Max DC voltage</DescriptionTerm>
            <DescriptionDetails
              numeric
              className="flex flex-wrap items-center gap-2"
            >
              1,412 V<Badge tone="success">Within limit</Badge>
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </InspectorSection>
      <InspectorButtons />
    </Inspector>
  );
}
