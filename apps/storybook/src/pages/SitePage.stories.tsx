import { useRef, useState } from "react";
import {
  type MapLayers,
  ReviewBar,
  ReviewLayout,
  SiteMap,
  type SiteMapHandle,
  type SiteRevision,
  type SiteShape,
  SiteRevisions,
  SiteSummary,
} from "@rensaar/ui";
import { FileUp } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { LOADING } from "../components/Map/map-play";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import {
  BUILDABLE_AREA,
  BUILDABLE_LAND,
  CONFIRMED,
  OUTER_EDGE,
  REVISIONS,
  SITE_AREA,
} from "./site-data";

const none = () => undefined;
const setbackOf = ({ obstacleType = "other", voltage }: SiteShape) =>
  obstacleType === "transmission-line" && voltage === undefined
    ? "The largest until the voltage is known"
    : `Default for a ${obstacleType.replace("-", " ")}`;

interface SitePageProps {
  onDownload: (revision: SiteRevision) => void;
  start?: string;
  preview?: boolean;
}

/** A confirmed site. Copy the arrangement: the site itself is a placeholder. */
function SitePage({
  onDownload,
  start = "site",
  preview = false,
}: SitePageProps) {
  const [panel, setPanel] = useState(start);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [layers, setLayers] = useState<MapLayers>({
    ground: "imagery",
    labels: true,
    preview,
    leftOut: false,
  });
  const map = useRef<SiteMapHandle>(null);
  return (
    <ReviewLayout
      className="h-dvh"
      tabsLabel="Site"
      bar={
        <ReviewBar
          title="Site"
          description="Pavagada Phase 2 · revision 3 · 5.4 ha"
          backLabel="Back to the project"
          onBack={none}
          secondary={{ label: "Edit names and facts", onClick: none }}
          primary={{
            label: "Import a new file",
            shortLabel: "Import",
            icon: FileUp,
            onClick: none,
          }}
        />
      }
      map={
        <SiteMap
          className="h-full"
          mapRef={map}
          tools={false}
          shapes={CONFIRMED}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          layers={layers}
          onLayersChange={setLayers}
          buildable={BUILDABLE_LAND}
          noMapDescription="The site’s figures and revisions are in the panel."
        />
      }
      panel={panel}
      onPanelChange={setPanel}
      panels={[
        {
          id: "site",
          label: "Site",
          content: (
            <SiteSummary
              shapes={CONFIRMED}
              area={SITE_AREA}
              outerEdge={OUTER_EDGE}
              buildable={{
                area: BUILDABLE_AREA,
                shown: layers.preview,
                onShownChange: (shown) => {
                  setLayers({ ...layers, preview: shown });
                },
              }}
              selectedIds={selectedIds}
              onSelect={(id) => {
                setSelectedIds([id]);
              }}
              onShow={(id) => {
                setSelectedIds([id]);
                map.current?.zoomTo([id]);
              }}
              onEditFacts={none}
              onClear={() => {
                setSelectedIds([]);
              }}
              setbackOf={setbackOf}
            />
          ),
        },
        {
          id: "revisions",
          label: "Revisions",
          count: REVISIONS.length,
          content: (
            <SiteRevisions revisions={REVISIONS} onDownload={onDownload} />
          ),
        },
      ]}
    />
  );
}

const meta = preview.meta({
  title: "Pages/Site",
  tags: ["map"],
  component: SitePage,
  parameters: { bleed: true, controls: { disable: true } },
  args: { onDownload: fn() },
});

/** The approved SitePage card: one preview switch in two places, and a plot selected from its record. */
export const Card = meta.story({
  globals: atDesktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await c.findByRole("button", { name: /^Zoom in/ }, LOADING);
    await userEvent.click(c.getByRole("button", { name: "Plot 2" }));
    await waitFor(() =>
      expect(c.getByRole("application")).toHaveAccessibleName(
        "Site map, 7 shapes, 1 selected",
      ),
    );
    const shown = c.getByRole("switch", {
      name: "Show the buildable-area preview on the map",
    });
    await userEvent.click(shown);
    await expect(shown).toBeChecked();
    await expect(c.getByText(/^Preview/)).toBeVisible();
    await userEvent.click(shown);
  },
});

/** Revisions, with the preview on the map. A download is the file as it was uploaded. */
export const Tablet = meta.story({
  globals: atTablet,
  args: { start: "revisions", preview: true },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    await c.findByRole("button", { name: /^Zoom in/ }, LOADING);
    await userEvent.click(
      c.getByRole("button", {
        name: "Download pavagada-boundary.kml, the original file of revision 1",
      }),
    );
    await expect(args.onDownload).toHaveBeenCalledWith(
      expect.objectContaining({ number: 1 }),
    );
    // The panels keep their tabs beside the map.
    await expect(c.getByRole("tab", { name: "Site" })).toBeVisible();
  },
});

/** The map over the panels, in the sheet. */
export const Phone = meta.story({
  globals: atMobile,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await c.findByRole("button", { name: /^Zoom in/ }, LOADING);
    await userEvent.click(c.getByRole("tab", { name: /^Revisions/ }));
    await expect(c.getByRole("list", { name: "Site revisions" })).toBeVisible();
    await userEvent.click(c.getByRole("tab", { name: "Site" }));
  },
});
