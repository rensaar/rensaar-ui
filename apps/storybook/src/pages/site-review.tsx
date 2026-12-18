import {
  type ComponentProps,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Button,
  ChoosingMatch,
  CrossingBoundary,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Field,
  ImportSummary,
  JoinedPlot,
  type MapPick,
  type MapPreview,
  type MapTool,
  type MapView,
  type ObstacleType,
  OpenBoundary,
  ProposedMatch,
  RepairDone,
  ReviewBar,
  ReviewLayout,
  Select,
  ShapeBulkBar,
  ShapeDetails,
  type ShapeFilter,
  ShapeList,
  type ShapeUse,
  SiteMap,
  type SiteMapHandle,
  type SiteShape,
  Toast,
  ToastProvider,
  ToastViewport,
} from "@rensaar/ui";
import { Trash2 } from "lucide-react";
import { idsFor, readinessOf } from "../components/Map/review-api";
import {
  CLOSING,
  FILE,
  GAP,
  JOINED,
  NOT_SHOWN,
  OVERLAP,
  PARTS,
  UPLOADED,
} from "./site-data";

// The review of an import, with a draft that keeps what people do to it. Copy
// the arrangement and the flow. The shapes are placeholders, and a real draft
// lives on the server.

const TYPES: [ObstacleType, string][] = [
  ["tree", "Tree"],
  ["building", "Building"],
  ["water-body", "Water body"],
  ["stream", "Stream"],
  ["canal", "Canal"],
  ["road", "Road"],
  ["transmission-line", "Transmission line"],
  ["other", "Other"],
];
const MARKED: Record<ShapeUse, string> = {
  plot: "plot",
  obstacle: "obstacle",
  "left-out": "left out",
  unmarked: "not marked",
};
const percent = (id: string) =>
  `${String(Math.round((OVERLAP[id] ?? 0) * 100))}%`;
const count = (n: number, one: string) =>
  `${n.toLocaleString("en-IN")} ${n === 1 ? one : `${one}s`}`;

const REPAIRS: Readonly<
  Record<string, ComponentProps<typeof RepairDone>["repair"]>
> = {
  "plot-1": { kind: "loop", area: 0.6 },
  "polygon-0412": { kind: "gap", gap: 140 },
};

export interface SiteReviewProps {
  shapes: SiteShape[];
  selectedIds?: string[];
}

export function SiteReview({
  shapes: uploaded,
  selectedIds: start = [],
}: SiteReviewProps) {
  const [shapes, setShapes] = useState(uploaded);
  const [history, setHistory] = useState<SiteShape[][]>([]);
  const [before, setBefore] = useState(UPLOADED);
  const [selectedIds, setSelectedIds] = useState(start);
  const [detailsOpen, setDetailsOpen] = useState(start.length === 1);
  const [panel, setPanel] = useState("shapes");
  const [filter, setFilter] = useState<ShapeFilter>("all");
  const [view, setView] = useState<MapView>("use");
  const [tool, setTool] = useState<MapTool>("pan");
  const [said, say] = useState("");
  const [toast, setToast] = useState("");
  const [picking, setPicking] = useState(false);
  const [closing, setClosing] = useState(false);
  const [part, setPart] = useState<"a" | "b">("a");
  const [blocked, setBlocked] = useState(false);
  const [tries, setTries] = useState(0);
  const [dialog, setDialog] = useState<"discard" | "confirm">();
  const [typing, setTyping] = useState<string[]>();
  const [type, setType] = useState<ObstacleType>("tree");
  const map = useRef<SiteMapHandle>(null);
  const summary = useRef<HTMLElement>(null);

  const selected = shapes.filter((shape) => selectedIds.includes(shape.id));
  const [only] = selected.length === 1 ? selected : [];
  const readiness = readinessOf(shapes);
  const toResolve = readiness.blockers.reduce((n, { count }) => n + count, 0);

  useEffect(() => {
    if (tries > 0) summary.current?.focus();
  }, [tries]);

  /** One change to the draft: one step to undo. */
  const change = (next: SiteShape[], words: string) => {
    setHistory([...history, shapes]);
    setShapes(next);
    setClosing(false);
    say(words);
  };
  const changeOnly = (id: string, facts: Partial<SiteShape>, words: string) => {
    change(
      shapes.map((s) => (s.id === id ? { ...s, ...facts } : s)),
      words,
    );
  };
  const undo = () => {
    const last = history.at(-1);
    if (!last) return;
    setShapes(last);
    setHistory(history.slice(0, -1));
    setToast("");
    say("Undone.");
  };

  const select = (ids: string[], many = ids.length > 1) => {
    setSelectedIds(ids);
    setDetailsOpen(ids.length === 1 && !many);
    // With nothing selected, a phone's sheet goes back to the list.
    if (ids.length === 0) setPanel("shapes");
    setPart("a");
  };
  const showOnly = (next: ShapeFilter) => {
    setFilter(next);
    setPanel("shapes");
    setDetailsOpen(false);
  };
  const toSummary = () => {
    setBlocked(true);
    setPanel("shapes");
    setDetailsOpen(false);
    setTries(tries + 1);
  };

  const mark = (
    ids: readonly string[],
    use: ShapeUse,
    obstacleType?: ObstacleType,
  ) => {
    const marked = shapes.filter((s) => ids.includes(s.id));
    if (marked.length === 0) return;
    if (
      use === "obstacle" &&
      !obstacleType &&
      marked.length > 1 &&
      marked.some((s) => !s.obstacleType)
    ) {
      setTyping([...ids]);
      return;
    }
    const next = shapes.map((s) =>
      ids.includes(s.id)
        ? { ...s, use, obstacleType: s.obstacleType ?? obstacleType }
        : s,
    );
    const left = next.filter((s) => s.use === "unmarked").length;
    const [first] = marked;
    const what =
      marked.length === 1 && first ? first.name : count(marked.length, "shape");
    change(
      next,
      `${what} marked as ${MARKED[use]}. ${left.toLocaleString("en-IN")} not marked.`,
    );
    if (marked.length > 1) setToast(`${what} marked as ${MARKED[use]}`);
  };
  const leaveOut = (id: string) => {
    mark([id], "left-out");
  };

  const repair = (
    shape: SiteShape,
    geometry: SiteShape["geometry"],
    words: string,
  ) => {
    setBefore(new Map(before).set(shape.id, shape));
    changeOnly(
      shape.id,
      { geometry, statuses: ["repair"], defect: undefined },
      words,
    );
  };
  const join = () => {
    // The file's order, whatever order they were ticked in.
    change(
      [...shapes, JOINED],
      "12 points joined into a plot. Check it: it closes from BP-12 back to BP-01.",
    );
    select([JOINED.id]);
    setPanel("details");
  };
  const unjoin = (facts: Partial<SiteShape>, words: string) => {
    change(
      shapes
        .filter((s) => s.id !== JOINED.id)
        .map((s) =>
          JOINED.joinedFrom?.includes(s.id) ? { ...s, ...facts } : s,
        ),
      words,
    );
  };

  const choose = (id: string) => {
    const chosen = shapes.find((s) => s.id === id);
    const plot2 = shapes.find((s) => s.id === "plot-2");
    if (!chosen) return;
    setPicking(false);
    change(
      shapes.map((s) =>
        s.id === id
          ? {
              ...s,
              use: "plot",
              change: "corrected",
              previous: plot2?.previous,
            }
          : s.id === "plot-2"
            ? { ...s, change: undefined, previous: undefined }
            : s,
      ),
      `${chosen.name} replaces Plot 2.`,
    );
    select([id]);
  };
  const pickWith = (
    tagOf: (shape: SiteShape) => string,
  ): MapPick | undefined =>
    picking
      ? {
          prompt: "Choose the shape that replaces Plot 2",
          current: shapes.find((s) => s.id === "plot-2")?.previous && {
            geometry:
              shapes.find((s) => s.id === "plot-2")?.previous ??
              JOINED.geometry,
            label: "Plot 2 now",
          },
          tagOf,
          canPick: (s) => s.geometry.type === "Polygon" && s.id !== "plot-3",
          onPick: choose,
          onCancel: () => {
            setPicking(false);
            say("Nothing changed.");
          },
        }
      : undefined;

  const hasDefect = (id: string) =>
    only?.id === id && only.statuses?.includes("defect") === true;
  const open = hasDefect("polygon-0412") ? only : undefined;
  const crossed = hasDefect("plot-4") ? only : undefined;
  const repaired = only?.statuses?.includes("repair") ? only : undefined;
  const preview: MapPreview | undefined =
    open && closing && open.defect
      ? {
          shape: open.id,
          closing: open.defect,
          label: "140 m, closes as a straight line",
        }
      : crossed
        ? {
            shape: crossed.id,
            keep: {
              geometry: PARTS[part].geometry,
              label: `Part ${part.toUpperCase()} · ${(PARTS[part].area / 10_000).toFixed(1)} ha`,
            },
            drop: {
              geometry: PARTS[part === "a" ? "b" : "a"].geometry,
              label: `Part ${part === "a" ? "B" : "A"} · ${(PARTS[part === "a" ? "b" : "a"].area / 10_000).toFixed(1)} ha`,
            },
          }
        : undefined;
  const show = () => map.current?.zoomTo(selectedIds);

  const problems = open ? (
    <OpenBoundary
      gap={GAP}
      limit={100}
      onShow={show}
      onPreview={setClosing}
      onClose={() => {
        if (open.geometry.type !== "LineString") return;
        const [first] = open.geometry.coordinates;
        if (!first) return;
        repair(
          open,
          {
            type: "Polygon",
            coordinates: [[...open.geometry.coordinates, first]],
          },
          `${open.name} closed with a straight line of 140 m.`,
        );
      }}
      onLeaveOut={() => {
        leaveOut(open.id);
      }}
    />
  ) : crossed ? (
    <CrossingBoundary
      parts={[
        { id: "a", letter: "A", area: PARTS.a.area },
        { id: "b", letter: "B", area: PARTS.b.area },
      ]}
      limit={1}
      chosenId={part}
      onChoose={(id) => {
        setPart(id === "b" ? "b" : "a");
      }}
      onShow={show}
      onKeep={(id) => {
        const kept = id === "b" ? "b" : "a";
        repair(
          crossed,
          PARTS[kept].geometry,
          `Part ${kept.toUpperCase()} of ${crossed.name} kept.`,
        );
      }}
      onLeaveOut={() => {
        leaveOut(crossed.id);
      }}
    />
  ) : repaired ? (
    <RepairDone
      repair={REPAIRS[repaired.id]}
      onShow={show}
      onUndo={() => {
        const was = before.get(repaired.id);
        if (was)
          changeOnly(
            repaired.id,
            {
              geometry: was.geometry,
              statuses: was.statuses,
              defect: was.defect,
            },
            `The repair of ${repaired.name} is undone. It has an open defect.`,
          );
      }}
    >
      Repaired: one part was kept where the boundary crossed itself.
    </RepairDone>
  ) : undefined;

  const match = picking ? (
    <ChoosingMatch
      current="Plot 2"
      onCancel={() => {
        setPicking(false);
      }}
    />
  ) : only?.change === "match" ? (
    <ProposedMatch
      current="Plot 2"
      overlap={OVERLAP[only.id] ?? 0}
      onConfirm={() => {
        changeOnly(
          only.id,
          { change: "corrected" },
          `${only.name} matched. It is Plot 2, corrected.`,
        );
      }}
      onChooseAnother={() => {
        setPicking(true);
        setDetailsOpen(false);
        say("Choose the shape that replaces Plot 2.");
      }}
      onMarkAsNew={() => {
        changeOnly(
          only.id,
          { change: "added", previous: undefined },
          `${only.name} marked as new.`,
        );
      }}
    />
  ) : undefined;

  const joined =
    only?.joinedFrom && only.statuses?.includes("to-check") ? (
      <JoinedPlot
        first="BP-01"
        last="BP-12"
        closing={CLOSING}
        onAccept={() => {
          changeOnly(
            only.id,
            { statuses: undefined, joinedFrom: undefined, name: "Plot 5" },
            "Joined plot accepted.",
          );
        }}
        onChangePoints={() => {
          unjoin({}, "The points are selected again.");
          select([...(JOINED.joinedFrom ?? [])], true);
          setPanel("shapes");
        }}
        onLeaveOut={() => {
          unjoin({ use: "left-out" }, "12 points left out.");
          select([]);
        }}
      />
    ) : undefined;

  const onKeyDown = (event: KeyboardEvent) => {
    const typingText =
      event.target instanceof HTMLInputElement && event.target.type === "text";
    if ((event.metaKey || event.ctrlKey) && event.key === "z" && !typingText) {
      event.preventDefault();
      undo();
    }
  };

  return (
    <ToastProvider>
      <ReviewLayout
        className="h-dvh"
        onKeyDown={onKeyDown}
        tabsLabel="Review"
        bar={
          <ReviewBar
            title="Review import"
            description={`${FILE} · ${count(shapes.length, "shape")}`}
            backLabel="Back to the project. The draft is kept"
            onBack={() => undefined}
            toResolve={toResolve}
            onToResolve={toSummary}
            secondary={{
              label: "Discard",
              menuLabel: "Discard import…",
              onClick: () => {
                setDialog("discard");
              },
            }}
            primary={{
              label: "Confirm import",
              shortLabel: "Confirm",
              onClick: () => {
                if (toResolve > 0) toSummary();
                else setDialog("confirm");
              },
            }}
          />
        }
        map={
          <SiteMap
            className="h-full"
            mapRef={map}
            shapes={shapes}
            selectedIds={selectedIds}
            onSelectedIdsChange={(ids) => {
              select(ids);
            }}
            tool={tool}
            onToolChange={setTool}
            view={view}
            onViewChange={setView}
            onMark={(use) => {
              mark(selectedIds, use);
            }}
            pick={pickWith((s) =>
              s.id === "plot-3"
                ? "Matched to Plot 3"
                : `${s.name} · ${percent(s.id)}`,
            )}
            preview={preview}
            announcement={said}
            toasts={<ToastViewport within="map" />}
            bar={
              <ShapeBulkBar
                done
                shapes={selected}
                onMark={(use) => {
                  mark(selectedIds, use);
                }}
                onJoin={join}
                onClear={() => {
                  setTool("pan");
                }}
              />
            }
          />
        }
        panel={panel}
        onPanelChange={setPanel}
        panels={[
          {
            id: "shapes",
            label: "Shapes",
            count: shapes.length,
            content: (
              <ShapeList
                className="flex-1"
                shapes={shapes}
                selectedIds={selectedIds}
                onSelectedIdsChange={(ids, many) => {
                  select(ids, many);
                  if (many) map.current?.startSelecting();
                }}
                onShow={(id) => map.current?.zoomTo([id])}
                onMark={mark}
                onJoin={join}
                view={view}
                filter={filter}
                onFilterChange={setFilter}
                readiness={readiness}
                filteredIds={idsFor(shapes, filter)}
                pick={pickWith((s) =>
                  s.id === "plot-3" ? "Matched to Plot 3" : percent(s.id),
                )}
                summary={
                  <ImportSummary
                    ref={summary}
                    compact
                    shapes={shapes}
                    readiness={readiness}
                    hiddenItems={NOT_SHOWN}
                    blocked={blocked}
                    onFilter={showOnly}
                  />
                }
              />
            ),
          },
        ]}
        detailsOpen={detailsOpen}
        onDetailsClose={() => {
          setDetailsOpen(false);
        }}
        details={
          <ShapeDetails
            className="flex-1"
            shapes={selected}
            onShow={show}
            onAnnounce={say}
            onChange={(facts) => {
              const { use } = facts;
              if (use) mark(selectedIds, use);
              else
                change(
                  shapes.map((s) =>
                    selectedIds.includes(s.id) ? { ...s, ...facts } : s,
                  ),
                  "",
                );
            }}
            problems={problems}
            match={match}
            joined={joined}
          />
        }
      />

      <Dialog
        open={dialog !== undefined}
        onOpenChange={(next) => {
          if (!next) setDialog(undefined);
        }}
      >
        {dialog === "discard" ? (
          <DialogContent size="sm">
            <DialogHeader dangerIcon={Trash2}>
              <DialogTitle>Discard this import?</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <DialogDescription>
                The draft is deleted, with everything marked in it. The site
                stays as it is.
              </DialogDescription>
            </DialogBody>
            <DialogActions>
              <DialogClose asChild>
                <Button>Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="danger">Discard import</Button>
              </DialogClose>
            </DialogActions>
          </DialogContent>
        ) : (
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>Confirm this import?</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <DialogDescription>
                It makes site revision 4, with{" "}
                {count(
                  shapes.filter((shape) => shape.use === "plot").length,
                  "plot",
                )}{" "}
                and{" "}
                {count(
                  shapes.filter((shape) => shape.use === "obstacle").length,
                  "obstacle",
                )}
                . Shapes not marked are left out.
              </DialogDescription>
            </DialogBody>
            <DialogActions>
              <DialogClose asChild>
                <Button>Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="primary">Confirm import</Button>
              </DialogClose>
            </DialogActions>
          </DialogContent>
        )}
      </Dialog>

      <Dialog
        open={typing !== undefined}
        onOpenChange={(next) => {
          if (!next) setTyping(undefined);
        }}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>
              Mark {count(typing?.length ?? 0, "shape")} as obstacles
            </DialogTitle>
          </DialogHeader>
          <DialogBody>
            <DialogDescription>
              The type goes on all of them. Heights can follow.
            </DialogDescription>
            <Field label="Type">
              <Select
                value={type}
                onChange={(event) => {
                  setType(event.target.value as ObstacleType);
                }}
              >
                {TYPES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </DialogBody>
          <DialogActions>
            <DialogClose asChild>
              <Button>Cancel</Button>
            </DialogClose>
            <Button
              variant="primary"
              onClick={() => {
                mark(typing ?? [], "obstacle", type);
                setTyping(undefined);
              }}
            >
              Mark as obstacles
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>

      <Toast
        inverse
        open={toast !== ""}
        onOpenChange={(next) => {
          if (!next) setToast("");
        }}
        action={
          <Button variant="link" onClick={undo}>
            Undo
          </Button>
        }
        actionAltText="Undo with Command Z"
      >
        {toast}
      </Toast>
    </ToastProvider>
  );
}
