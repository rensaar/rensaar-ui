import {
  Building,
  Droplet,
  Link2,
  type LucideIcon,
  Minus,
  OctagonAlert,
  PencilLine,
  Plus,
  Route,
  Shapes,
  Spline,
  TreeDeciduous,
  TriangleAlert,
  UtilityPole,
  Waves,
  Wrench,
} from "lucide-react";
import { type MarkerKind, markerIcon, typeIcon } from "./map-data.ts";
import type { MarkerTone } from "./map-images.ts";
import type { ObstacleType, ShapeUse } from "./types.ts";

export interface MapMarker {
  icon: LucideIcon;
  tone: MarkerTone;
  /** What it says, in the list and to screen readers. */
  label: string;
}

export const OBSTACLES: Record<
  ObstacleType,
  { icon: LucideIcon; label: string; plural: string }
> = {
  tree: { icon: TreeDeciduous, label: "Tree", plural: "Trees" },
  building: { icon: Building, label: "Building", plural: "Buildings" },
  "water-body": { icon: Droplet, label: "Water body", plural: "Water bodies" },
  stream: { icon: Spline, label: "Stream", plural: "Streams" },
  canal: { icon: Waves, label: "Canal", plural: "Canals" },
  road: { icon: Route, label: "Road", plural: "Roads" },
  "transmission-line": {
    icon: UtilityPole,
    label: "Transmission line",
    plural: "Transmission lines",
  },
  other: { icon: Shapes, label: "Other", plural: "Others" },
};

export const MARKERS: Record<MarkerKind, MapMarker> = {
  defect: { icon: OctagonAlert, tone: "danger", label: "Open defect" },
  "to-check": { icon: TriangleAlert, tone: "warning", label: "To check" },
  repair: {
    icon: Wrench,
    tone: "neutral",
    label: "Repaired, can be undone",
  },
  match: { icon: Link2, tone: "warning", label: "Match to answer" },
  added: { icon: Plus, tone: "success", label: "Added" },
  removed: { icon: Minus, tone: "danger", label: "Removed" },
  corrected: { icon: PencilLine, tone: "neutral", label: "Corrected" },
};

export const USES: Record<ShapeUse, string> = {
  plot: "Plot",
  obstacle: "Obstacle",
  unmarked: "Not marked",
  "left-out": "Left out",
};

/** Every marker the map can draw, by the name its layers ask for. */
export const MARKER_IMAGES: {
  id: string;
  icon: LucideIcon;
  tone: MarkerTone;
}[] = [
  ...(Object.keys(OBSTACLES) as ObstacleType[]).map((type) => ({
    id: typeIcon(type),
    icon: OBSTACLES[type].icon,
    tone: "neutral" as const,
  })),
  ...(Object.keys(MARKERS) as MarkerKind[]).map((kind) => ({
    id: markerIcon(kind),
    icon: MARKERS[kind].icon,
    tone: MARKERS[kind].tone,
  })),
];
