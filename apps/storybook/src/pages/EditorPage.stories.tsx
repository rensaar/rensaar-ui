import {
  BrandMark,
  Button,
  CanvasLegend,
  CanvasSlot,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  Icon,
  NorthArrow,
  ScaleBar,
  Segment,
  SegmentedControl,
  Tooltip,
  TooltipProvider,
} from "@rensaar/ui";
import { ArrowLeft, Download, Layers, Share2, X } from "lucide-react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import {
  DemoInspector,
  DemoLayers,
  DemoToolbar,
  DemoZoom,
  useDemoLayers,
} from "../components/canvas-demo";
import { LEGEND, PlanCanvas } from "../components/plan-drawing";
import { DemoStatusBar } from "../components/StatusBar/StatusBar.stories";
import { atDesktop, atMobile, atTablet } from "../components/viewports";

const none = () => undefined;

/**
 * The layout editor, composed from the canvas components. Copy the
 * arrangement, not the plan: that drawing is a placeholder.
 */
const EditorPage = () => {
  // The docked panel and the drawer show the same layers.
  const layers = useDemoLayers();
  return (
    <div className="flex h-dvh flex-col bg-default font-sans text-md text-default">
      <header className="flex h-topbar-height shrink-0 items-center gap-3 border-b border-default bg-surface px-3">
        <Button variant="ghost" iconOnly aria-label="Back to projects">
          <Icon icon={ArrowLeft} />
        </Button>
        <BrandMark className="hidden tablet:block" />
        <div className="flex min-w-20 flex-col">
          <h1 className="truncate font-semibold text-strong">
            Pavagada Phase 2
          </h1>
          <p className="hidden truncate text-xs text-muted tablet:block">
            Layout · 50.04 MWp · edited by Kavya S.
          </p>
        </div>
        <Drawer>
          <DrawerTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label="Layers"
              className="desktop:hidden"
            >
              <Icon icon={Layers} />
            </Button>
          </DrawerTrigger>
          <DrawerContent side="left">
            <DrawerTitle className="sr-only">Layers</DrawerTitle>
            <DrawerDescription className="sr-only">
              What is on the canvas, in drawing order.
            </DrawerDescription>
            <DemoLayers
              state={layers}
              className="flex-1"
              close={
                <DrawerClose asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label="Close layers"
                  >
                    <Icon icon={X} />
                  </Button>
                </DrawerClose>
              }
            />
          </DrawerContent>
        </Drawer>
        <span className="flex-1" />
        <SegmentedControl
          label="View"
          hideLabel
          defaultValue="layout"
          className="hidden min-w-0 overflow-x-auto scrollbar-none tablet:flex"
        >
          <Segment value="layout">Layout</Segment>
          <Segment value="strings">Strings</Segment>
          <Segment value="cables">Cables</Segment>
          <Segment value="boq">BOQ</Segment>
        </SegmentedControl>
        <span className="hidden flex-1 tablet:block" />
        <TooltipProvider>
          <Tooltip content="Share" side="bottom">
            <Button
              iconOnly
              aria-label="Share"
              className="hidden tablet:max-desktop:inline-flex"
            >
              <Icon icon={Share2} />
            </Button>
          </Tooltip>
        </TooltipProvider>
        <Button className="hidden desktop:inline-flex">
          <Icon icon={Share2} />
          Share
        </Button>
        <Button variant="primary">
          <Icon icon={Download} />
          <span className="sr-only tablet:not-sr-only">Export</span>
        </Button>
      </header>
      <main className="relative flex min-h-0 flex-1 flex-col tablet:flex-row">
        <DemoLayers
          state={layers}
          className="hidden w-canvas-panel-width shrink-0 border-r border-default desktop:flex"
        />
        <PlanCanvas
          tall
          className="min-h-0 flex-1"
          artClassName="@tablet/canvas:max-desktop:pr-canvas-beside-inspector"
        >
          <CanvasSlot position="tools">
            <DemoToolbar />
          </CanvasSlot>
          <CanvasSlot
            position="legend"
            // One row; while the inspector floats, the zoom is a row of its own above it.
            className="pointer-events-none right-3 flex-wrap-reverse items-start *:pointer-events-auto tablet:max-desktop:right-canvas-beside-inspector"
          >
            <CanvasLegend items={LEGEND} />
            <div className="flex flex-col gap-2">
              <NorthArrow onReset={none} />
              <ScaleBar metresPerPixel={1.04} />
            </div>
            <div className="ml-auto tablet:max-desktop:ml-0 tablet:max-desktop:basis-full">
              <DemoZoom />
            </div>
          </CanvasSlot>
        </PlanCanvas>
        <DemoInspector
          sheet
          className="max-h-1/2 overflow-auto tablet:absolute tablet:inset-y-3 tablet:right-3 tablet:z-sticky tablet:max-h-none tablet:w-canvas-inspector-width desktop:static desktop:shrink-0 desktop:border-l desktop:border-default"
        />
      </main>
      <DemoStatusBar />
    </div>
  );
};

const meta = preview.meta({
  title: "Pages/EditorPage",
  render: EditorPage,
  parameters: { bleed: true },
});

/** The approved EditorPage card, rebuilt from the components. */
export const Card = meta.story({});

export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tree", { name: "Layers" })).toBeVisible();
    await expect(
      canvas.getByRole("region", { name: "Inverter B-07" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Layers" })).toBeNull();
  },
});

/** Layers come from the bar's button, and the inspector floats over the canvas. */
export const Tablet = meta.story({
  globals: atTablet,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("tree")).toBeNull();
    const zoom = canvas.getByRole("group", { name: "Zoom" });
    const inspector = canvas.getByRole("region", { name: "Inverter B-07" });
    // Nothing on the canvas is under the inspector.
    await expect(zoom.getBoundingClientRect().right).toBeLessThan(
      inspector.getBoundingClientRect().left,
    );
    // Nor over the legend's row: the zoom wraps above it.
    const north = canvas.getByRole("button", { name: /^North/ });
    await expect(zoom.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      north.getBoundingClientRect().top,
    );
    await userEvent.click(canvas.getByRole("button", { name: "Layers" }));
    const sheet = await screen.findByRole("dialog", { name: "Layers" });
    await waitFor(async () => {
      await expect(sheet.getBoundingClientRect().left).toBe(0);
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).toBeNull();
    });
  },
});

/** The inspector peeks under the canvas until it is opened. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "Inverter B-07" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: "X" })).toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Show properties" }),
    );
    await expect(canvas.getByRole("textbox", { name: "X" })).toBeVisible();
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
