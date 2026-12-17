"use client";

import {
  type FocusEvent,
  type ReactNode,
  useLayoutEffect,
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
import { formatArea, formatCount, lengthOf, sizeOf } from "../Map/describe.ts";
import { areaOf } from "../Map/geometry.ts";
import { OBSTACLES, USES } from "../Map/map-icons.ts";
import { MapSwatch } from "../Map/MapSwatch.tsx";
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
  /** The setback in metres that the preview keeps while a line's voltage is not known. */
  setbackNotKnown?: number;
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

const FORM = {
  Polygon: undefined,
  LineString: "line",
  Point: "point",
} as const;

function describe(shape: SiteShape): string {
  const folder = shape.folder?.at(-1);
  if (shape.joinedFrom)
    return [
      `From ${formatCount(shape.joinedFrom.length)} points`,
      sizeOf(shape.geometry),
      perimeterOf(shape),
    ].join(" · ");
  const settled = shape.use === "plot" || shape.use === "obstacle";
  return (
    settled
      ? [folder, FORM[shape.geometry.type], sizeOf(shape.geometry)]
      : [folder, USES[shape.use].toLowerCase()]
  )
    .filter(Boolean)
    .join(" · ");
}

const perimeterOf = (shape: SiteShape) =>
  `${formatCount(lengthOf(shape.geometry))} m`;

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
  setbackNotKnown,
  ref,
  onFocus,
  onBlur,
  className,
  ...rest
}: ShapeDetailsProps) {
  // A fix takes its own button away. The focus then stays in the details,
  // rather than going back to the top of the page.
  const root = useRef<HTMLElement>(null);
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
          title="Nothing selected"
          description="Click a shape on the map, or a row in the list, to see it here."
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
        description={many ? (use ? USES[use] : "Mixed") : describe(only)}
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
            <InspectorSection title="Use">
              <SegmentedControl
                label="Use"
                hideLabel
                value={use ?? ""}
                onValueChange={(next) => {
                  onChange({ use: next as SiteShape["use"] });
                }}
                className="items-stretch"
              >
                <Segment value="plot" className="flex-1">
                  Plot
                </Segment>
                <Segment value="obstacle" className="flex-1">
                  Obstacle
                </Segment>
                <Segment value="left-out" className="flex-1">
                  Leave out
                </Segment>
              </SegmentedControl>
              {use === "unmarked" ? (
                <p className="text-sm text-muted">
                  Not marked: {many ? "they are" : "it is"} left out when you
                  confirm.
                </p>
              ) : use === undefined ? (
                <p className="text-sm text-muted">Mixed</p>
              ) : null}
            </InspectorSection>
            {use === "plot" ? (
              <PlotSection
                key={key}
                shapes={shapes}
                only={only}
                onChange={onChange}
              />
            ) : null}
            {use === "obstacle" ? (
              <ObstacleSection
                key={key}
                shapes={shapes}
                only={only}
                onChange={onChange}
                onAnnounce={onAnnounce}
                setbackNotKnown={setbackNotKnown}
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
}

const Note = ({ children }: { children: ReactNode }) => (
  <span className="block font-sans text-sm text-muted">{children}</span>
);

function NameField({
  only,
  onChange,
}: Pick<SectionProps, "only" | "onChange">) {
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
    <Field label="Name">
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

function PlotSection({ shapes, only, onChange }: SectionProps) {
  const area = shared(shapes, (s) => formatArea(areaOf(s.geometry)));
  const stated = shared(shapes, (s) =>
    s.fileArea === undefined ? undefined : formatArea(s.fileArea),
  );
  const perimeter = shared(shapes, perimeterOf);
  const overlaps = shapes.length === 1 ? (only.overlaps ?? []) : [];
  return (
    <InspectorSection title={shapes.length > 1 ? "Plots" : "Plot"}>
      {shapes.length === 1 ? (
        <NameField only={only} onChange={onChange} />
      ) : null}
      <DescriptionList size="sm">
        <DescriptionItem>
          <DescriptionTerm>Area</DescriptionTerm>
          <DescriptionDetails numeric>
            {area.value ?? "Mixed"}
          </DescriptionDetails>
        </DescriptionItem>
        {stated.value !== undefined ? (
          <DescriptionItem>
            <DescriptionTerm>Area in the file</DescriptionTerm>
            <DescriptionDetails numeric>
              {stated.value} <Note>for information</Note>
            </DescriptionDetails>
          </DescriptionItem>
        ) : null}
        <DescriptionItem>
          <DescriptionTerm>Perimeter</DescriptionTerm>
          <DescriptionDetails numeric>
            {perimeter.value ?? "Mixed"}
          </DescriptionDetails>
        </DescriptionItem>
        {overlaps.length > 0 ? (
          <DescriptionItem>
            <DescriptionTerm>Overlaps</DescriptionTerm>
            <DescriptionDetails>
              {overlaps.map((other) => (
                <span key={other.id} className="block">
                  {other.name} · {formatArea(other.area)}
                </span>
              ))}
              <Note>doesn’t stop confirming</Note>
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
  setbackNotKnown,
}: SectionProps & Pick<ShapeDetailsProps, "onAnnounce" | "setbackNotKnown">) {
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
                {type.mixed ? "Mixed" : "Choose a type"}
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
                  voltage.mixed ? "Mixed" : giving ? undefined : "Not known"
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
        <ShapeProblem kind="to-check" title="Voltage not known.">
          The preview keeps the largest {current.value} setback
          {setbackNotKnown === undefined
            ? ""
            : `, ${formatCount(setbackNotKnown)} m,`}{" "}
          until you give the voltage.
        </ShapeProblem>
      ) : null}
      {cleared ? (
        <ShapeProblem
          kind="note"
          title={`Changed from ${OBSTACLES[cleared.from].label.toLowerCase()}.`}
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
          Its {and.format(cleared.words)} no longer{" "}
          {cleared.words.length === 1 ? "applies" : "apply"}, so{" "}
          {cleared.words.length === 1 ? "it was" : "they were"} cleared.
        </ShapeProblem>
      ) : null}
    </InspectorSection>
  );
}
