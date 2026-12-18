"use client";

import {
  type FocusEvent,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { LocateFixed, MousePointerClick, Undo2 } from "lucide-react";
import { Button } from "../Button/Button.tsx";
import { Checkbox } from "../Checkbox/Checkbox.tsx";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "../DescriptionList/DescriptionList.tsx";
import { EmptyState } from "../EmptyState/EmptyState.tsx";
import { Field } from "../Field/Field.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Input } from "../Input/Input.tsx";
import {
  Inspector,
  InspectorFields,
  InspectorHeader,
  type InspectorProps,
  InspectorSection,
} from "../Inspector/Inspector.tsx";
import {
  formatArea,
  formatCount,
  formatLength,
  lengthOf,
  sizeOf,
} from "../Map/describe.ts";
import { areaOf } from "../Map/geometry.ts";
import { OBSTACLES, USES } from "../Map/map-icons.ts";
import { MapSwatch } from "../Map/MapSwatch.tsx";
import {
  type SiteLabels,
  type SiteWords,
  siteWords,
} from "../Map/site-words.ts";
import type { ObstacleType, SiteShape } from "../Map/types.ts";
import { NumberInput } from "../NumberInput/NumberInput.tsx";
import {
  Segment,
  SegmentedControl,
} from "../SegmentedControl/SegmentedControl.tsx";
import { Select } from "../Select/Select.tsx";
import {
  factsLost,
  type ShapeFacts,
  takesVoltage,
  takesWidth,
} from "./obstacle-facts.ts";
import { ShapeProblem } from "./ShapeProblem.tsx";

/** A mark the API may allow a shape: its `marks`. */
export type ShapeMark = "plot" | "obstacle";

/**
 * Why the API turned a mark off, as a SiteWords key under `details.markOff`:
 * a point is not a plot; joined points make plots only.
 */
export type ShapeMarkOff = "pointNotPlot" | "joinedPointsPlotOnly";

const BOTH: readonly ShapeMark[] = ["plot", "obstacle"];

export interface ShapeDetailsProps extends Omit<
  InspectorProps,
  "children" | "sheet" | "open" | "defaultOpen" | "onOpenChange" | "onChange"
> {
  /** What is selected: one shape, several, or none. */
  shapes: readonly SiteShape[];
  /**
   * A change to every selected shape, as one step to undo. A key with an
   * undefined value clears that fact.
   */
  onChange: (facts: ShapeFacts) => void;
  /** Fly the map to the selection. */
  onShow?: () => void;
  /** Something that just happened here, for screen readers. Say it in the page's live region. */
  onAnnounce?: (text: string) => void;
  /** The shape's open defects and repairs, such as an `OpenBoundary` or a `RepairDone`. */
  problems?: ReactNode;
  /** Its match to the current site: a `ProposedMatch` or a `ChoosingMatch`. */
  match?: ReactNode;
  /** For a plot joined from points and not accepted yet: a `JoinedPlot`. */
  joined?: ReactNode;
  /**
   * The marks the shapes may have, from the API's `marks`. Each one missing is
   * turned off in Use. With neither, only Leave out is possible, and it says
   * so. Default both.
   */
  marks?: readonly ShapeMark[];
  /**
   * The API's reason for the mark `marks` leaves out. It shows under Use,
   * tied to the option it turns off. Never work it out from the geometry:
   * without it there is no help line.
   */
  markOff?: ShapeMarkOff;
  /**
   * An open defect that can't be fixed here, such as an `OtherDefect`: Plot
   * and Obstacle are turned off, and only Leave out is possible.
   *
   * Deprecated: pass `marks={[]}`. It is removed in the next major version.
   */
  onlyLeaveOut?: boolean;
  /** The app's words, in place of the defaults in the SiteWords card. */
  labels?: SiteLabels;
}

/** What every one of them has, "mixed" when they differ. */
function shared<T>(
  shapes: readonly SiteShape[],
  read: (shape: SiteShape) => T,
): { value: T | undefined; mixed: boolean } {
  const [first, ...rest] = shapes.map(read);
  return rest.every((value) => value === first)
    ? { value: first, mixed: false }
    : { value: undefined, mixed: true };
}

function describe(shape: SiteShape, words: SiteWords): string {
  const folder = shape.folder?.at(-1);
  if (shape.joinedFrom)
    return [
      `From ${formatCount(shape.joinedFrom.length)} points`,
      sizeOf(shape.geometry),
      perimeterOf(shape),
    ].join(" · ");
  const { geometry } = shape;
  const lines =
    geometry.type === "MultiLineString" ? geometry.coordinates.length : 0;
  const kind =
    geometry.type === "Point"
      ? { kind: words["details.kind.point"] }
      : geometry.type === "LineString" || lines === 1
        ? {
            kind: words["details.kind.line"],
            size: formatLength(lengthOf(geometry)),
          }
        : lines > 1
          ? {
              kind: words["details.lineParts"]({
                parts: lines,
                length: formatLength(lengthOf(geometry)),
              }),
            }
          : { kind: words["details.kind.area"], size: sizeOf(geometry) };
  return words["details.head"]({ folder, ...kind });
}

const perimeterOf = (shape: SiteShape) =>
  formatLength(lengthOf(shape.geometry));

/**
 * What is selected on the map or in the list: what it is for, its facts, and
 * what needs attention. The fields follow its type and its form. With several
 * selected it shows what they share.
 */
export function ShapeDetails({
  shapes,
  onChange,
  onShow,
  onAnnounce,
  problems,
  match,
  joined,
  marks = BOTH,
  markOff,
  onlyLeaveOut: leaveOutOnly = false,
  labels,
  ref,
  onFocus,
  onBlur,
  className,
  ...rest
}: ShapeDetailsProps) {
  // A fix takes its own button away. The focus then stays in the details,
  // rather than going back to the top of the page.
  const root = useRef<HTMLElement>(null);
  const words = useMemo(() => siteWords(labels), [labels]);
  const can = new Set<ShapeMark>(leaveOutOnly ? [] : marks);
  const reasonId = useId();
  const reason = markOff && can.size === 1 ? reasonId : undefined;
  const inside = useRef(false);
  useLayoutEffect(() => {
    if (inside.current && document.activeElement === document.body)
      root.current?.focus();
  });
  const props = {
    ...rest,
    ref: useMergedRefs(root, ref),
    tabIndex: -1,
    className: cn("focus-visible:focus-inside", className),
    onFocus: (event: FocusEvent<HTMLElement>) => {
      inside.current = true;
      onFocus?.(event);
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      inside.current = false;
      onBlur?.(event);
    },
  };
  const [only] = shapes;
  if (!only)
    return (
      <Inspector
        aria-label="Shape details"
        aria-labelledby={undefined}
        {...props}
      >
        <EmptyState
          icon={MousePointerClick}
          titleLevel={2}
          title={words["details.none.title"]}
          description={words["details.none.body"]}
        />
      </Inspector>
    );
  const many = shapes.length > 1;
  const use = shared(shapes, (s) => s.use).value;
  const form = shared(shapes, (s) => s.geometry.type).value;
  const name = many
    ? `${formatCount(shapes.length)} shapes selected`
    : only.name;
  const key = shapes.map((s) => s.id).join("\n");
  return (
    <Inspector {...props}>
      <InspectorHeader
        picture={
          use ? <MapSwatch of={{ use, form: form ?? "Polygon" }} /> : undefined
        }
        title={name}
        description={
          many
            ? use
              ? USES[use]
              : words["details.mixed"]
            : describe(only, words)
        }
        actions={
          onShow ? (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label={`Zoom to ${many ? "the selection" : name}`}
              onClick={onShow}
            >
              <Icon icon={LocateFixed} />
            </Button>
          ) : undefined
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {joined && !many ? (
          <>
            <InspectorSection aria-label="To check">{joined}</InspectorSection>
            <InspectorSection title="Checked like any plot">
              {problems ?? (
                <p className="text-sm text-muted">
                  No defects: it doesn’t cross itself.
                </p>
              )}
            </InspectorSection>
          </>
        ) : (
          <>
            <InspectorSection title={words["details.use"]}>
              <SegmentedControl
                label={words["details.use"]}
                hideLabel
                value={use ?? ""}
                onValueChange={(next) => {
                  onChange({ use: next as SiteShape["use"] });
                }}
                className="items-stretch"
              >
                <Segment
                  value="plot"
                  disabled={!can.has("plot")}
                  aria-describedby={can.has("plot") ? undefined : reason}
                  className="flex-1"
                >
                  {words["details.plot"]}
                </Segment>
                <Segment
                  value="obstacle"
                  disabled={!can.has("obstacle")}
                  aria-describedby={can.has("obstacle") ? undefined : reason}
                  className="flex-1"
                >
                  {words["details.obstacle"]}
                </Segment>
                <Segment value="left-out" className="flex-1">
                  {words["details.leaveOut"]}
                </Segment>
              </SegmentedControl>
              {reason && markOff ? (
                <p id={reason} className="text-sm text-muted">
                  {words[`details.markOff.${markOff}`]}
                </p>
              ) : null}
              {can.size === 0 ? (
                <p className="text-sm text-muted">
                  {words["details.onlyLeaveOut"]}
                </p>
              ) : use === "unmarked" ? (
                <p className="text-sm text-muted">
                  {many
                    ? "Not marked: they are left out when you confirm."
                    : words["details.notMarked"]}
                </p>
              ) : use === undefined ? (
                <p className="text-sm text-muted">{words["details.mixed"]}</p>
              ) : null}
            </InspectorSection>
            {use === "plot" ? (
              <PlotSection
                key={key}
                shapes={shapes}
                only={only}
                onChange={onChange}
                words={words}
              />
            ) : null}
            {use === "obstacle" ? (
              <ObstacleSection
                key={key}
                shapes={shapes}
                only={only}
                onChange={onChange}
                onAnnounce={onAnnounce}
                words={words}
              />
            ) : null}
            {problems ? (
              <InspectorSection title="Problems">
                <div className="grid gap-2">{problems}</div>
              </InspectorSection>
            ) : null}
            {match ? (
              <InspectorSection title="Matched to the current site">
                {match}
              </InspectorSection>
            ) : null}
          </>
        )}
      </div>
    </Inspector>
  );
}

interface SectionProps {
  shapes: readonly SiteShape[];
  only: SiteShape;
  onChange: (facts: ShapeFacts) => void;
  words: SiteWords;
}

const Note = ({ children }: { children: ReactNode }) => (
  <span className="block font-sans text-sm text-muted">{children}</span>
);

function NameField({
  only,
  onChange,
  words,
}: Pick<SectionProps, "only" | "onChange" | "words">) {
  const [text, setText] = useState(only.name);
  const [shown, setShown] = useState(only.name);
  // Undone elsewhere, or renamed.
  if (shown !== only.name) {
    setShown(only.name);
    setText(only.name);
  }
  const save = () => {
    const name = text.trim();
    if (name === "") setText(only.name);
    else if (name !== only.name) onChange({ name });
  };
  return (
    <Field label={words["details.name"]}>
      <Input
        size="sm"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") save();
        }}
      />
    </Field>
  );
}

function PlotSection({ shapes, only, onChange, words }: SectionProps) {
  const area = shared(shapes, (s) => formatArea(areaOf(s.geometry)));
  const stated = shared(shapes, (s) =>
    s.fileArea === undefined ? undefined : formatArea(s.fileArea),
  );
  const perimeter = shared(shapes, perimeterOf);
  const overlaps = shapes.length === 1 ? (only.overlaps ?? []) : [];
  return (
    <InspectorSection title={shapes.length > 1 ? "Plots" : "Plot"}>
      {shapes.length === 1 ? (
        <NameField only={only} onChange={onChange} words={words} />
      ) : null}
      <DescriptionList size="sm">
        <DescriptionItem>
          <DescriptionTerm>Area</DescriptionTerm>
          <DescriptionDetails numeric>
            {area.value ?? words["details.mixed"]}
          </DescriptionDetails>
        </DescriptionItem>
        {stated.value !== undefined ? (
          <DescriptionItem>
            <DescriptionTerm>{words["details.areaInFile"]}</DescriptionTerm>
            <DescriptionDetails numeric>
              {stated.value} <Note>{words["details.forInformation"]}</Note>
            </DescriptionDetails>
          </DescriptionItem>
        ) : null}
        <DescriptionItem>
          <DescriptionTerm>Perimeter</DescriptionTerm>
          <DescriptionDetails numeric>
            {perimeter.value ?? words["details.mixed"]}
          </DescriptionDetails>
        </DescriptionItem>
        {overlaps.length > 0 ? (
          <DescriptionItem>
            <DescriptionTerm>{words["details.overlaps"]}</DescriptionTerm>
            <DescriptionDetails>
              {overlaps.map((other) => (
                <span key={other.id} className="block">
                  {other.name} · {formatArea(other.area)}
                </span>
              ))}
              <Note>{words["details.noStop"]}</Note>
            </DescriptionDetails>
          </DescriptionItem>
        ) : null}
      </DescriptionList>
    </InspectorSection>
  );
}

interface Cleared {
  from: ObstacleType;
  facts: ShapeFacts;
  words: string[];
}

const and = new Intl.ListFormat("en-GB", { type: "conjunction" });

function ObstacleSection({
  shapes,
  only,
  onChange,
  onAnnounce,
  words,
}: SectionProps & Pick<ShapeDetailsProps, "onAnnounce">) {
  const type = shared(shapes, (s) => s.obstacleType);
  const height = shared(shapes, (s) => s.height);
  const width = shared(shapes, (s) => s.width);
  const voltage = shared(shapes, (s) => s.voltage);
  const current = shared(shapes, (s) => s.current ?? "AC");
  const wide = shapes.every((s) => takesWidth(s));
  const electric = takesVoltage(type.value);
  const notKnown = electric && !voltage.mixed && voltage.value === undefined;
  /** "Voltage not known" was unticked, and the voltage is still to be typed. */
  const [giving, setGiving] = useState(false);
  const [cleared, setCleared] = useState<Cleared>();

  const changeType = (next: ObstacleType) => {
    const lost = shapes.length === 1 ? factsLost(only, next) : undefined;
    const facts: ShapeFacts = { obstacleType: next };
    if (!takesVoltage(next)) {
      facts.voltage = undefined;
      facts.current = undefined;
    }
    if (!shapes.every((s) => takesWidth(s, next))) facts.width = undefined;
    setGiving(false);
    setCleared(
      lost && only.obstacleType
        ? { from: only.obstacleType, ...lost }
        : undefined,
    );
    onChange(facts);
    if (lost)
      onAnnounce?.(
        `${only.name} changed to ${OBSTACLES[next].label.toLowerCase()}. Its ${and.format(lost.words)} cleared.`,
      );
  };

  return (
    <InspectorSection title={shapes.length > 1 ? "Obstacles" : "Obstacle"}>
      <InspectorFields>
        <Field label="Type" className="col-span-full">
          <Select
            size="sm"
            required
            value={type.value ?? ""}
            onChange={(event) => {
              changeType(event.target.value as ObstacleType);
            }}
          >
            {type.value === undefined ? (
              <option value="" disabled>
                {type.mixed ? words["details.mixed"] : "Choose a type"}
              </option>
            ) : null}
            {(Object.keys(OBSTACLES) as ObstacleType[]).map((value) => (
              <option key={value} value={value}>
                {OBSTACLES[value].label}
              </option>
            ))}
          </Select>
        </Field>
        {electric ? (
          <>
            <Field label="Voltage">
              <NumberInput
                size="sm"
                unit="kV"
                min={0}
                value={voltage.value ?? null}
                mixed={voltage.mixed}
                placeholder={
                  voltage.mixed
                    ? words["details.mixed"]
                    : giving
                      ? undefined
                      : "Not known"
                }
                disabled={notKnown && !giving}
                onValueCommit={(next) => {
                  if (next === (voltage.value ?? null)) return;
                  setGiving(false);
                  onChange({ voltage: next ?? undefined });
                }}
              />
            </Field>
            <SegmentedControl
              label="Current"
              value={current.value ?? ""}
              onValueChange={(next) => {
                onChange({ current: next as "AC" | "DC" });
              }}
            >
              <Segment value="AC">AC</Segment>
              <Segment value="DC">DC</Segment>
            </SegmentedControl>
            <Checkbox
              className="col-span-full"
              checked={notKnown && !giving}
              onCheckedChange={(checked) => {
                setGiving(!checked);
                if (checked && !notKnown) onChange({ voltage: undefined });
              }}
            >
              Voltage not known
            </Checkbox>
          </>
        ) : null}
        <Field label="Height">
          <NumberInput
            size="sm"
            unit="m"
            min={0}
            required
            value={height.value ?? null}
            mixed={height.mixed}
            placeholder={height.mixed ? words["details.mixed"] : undefined}
            onValueCommit={(next) => {
              if (next !== (height.value ?? null))
                onChange({ height: next ?? undefined });
            }}
          />
        </Field>
        {wide ? (
          <Field label="Width" optional>
            <NumberInput
              size="sm"
              unit="m"
              min={0}
              value={width.value ?? null}
              mixed={width.mixed}
              placeholder={width.mixed ? words["details.mixed"] : undefined}
              onValueCommit={(next) => {
                if (next !== (width.value ?? null))
                  onChange({ width: next ?? undefined });
              }}
            />
          </Field>
        ) : null}
      </InspectorFields>
      {wide ? (
        <p className="text-sm text-muted">
          Height 0 means on the surface. The width is added before the setback,
          half on each side of the line.
        </p>
      ) : null}
      {notKnown ? (
        <ShapeProblem
          kind="to-check"
          title={
            shapes.length === 1
              ? words["fix.voltageNotKnown.title"]({ name: only.name })
              : undefined
          }
        >
          {words["fix.voltageNotKnown.body"]}
        </ShapeProblem>
      ) : null}
      {cleared ? (
        <ShapeProblem
          kind="note"
          actions={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCleared(undefined);
                onChange({ obstacleType: cleared.from, ...cleared.facts });
                onAnnounce?.(
                  `${only.name} is a ${OBSTACLES[cleared.from].label.toLowerCase()} again, with its ${and.format(cleared.words)}.`,
                );
              }}
            >
              <Icon icon={Undo2} />
              Undo
            </Button>
          }
        >
          {words["details.typeCleared"]({
            from: OBSTACLES[cleared.from].label.toLowerCase(),
            cleared: cleared.words,
            count: cleared.words.length,
          })}
        </ShapeProblem>
      ) : null}
    </InspectorSection>
  );
}
