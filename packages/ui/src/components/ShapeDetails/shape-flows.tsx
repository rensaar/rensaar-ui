"use client";

import { useMemo, useState } from "react";
import { LocateFixed, Undo2 } from "lucide-react";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { formatArea, formatDistance, formatLength } from "../Map/describe.ts";
import { type SiteLabels, siteWords } from "../Map/site-words.ts";
import { Radio, RadioGroup } from "../RadioGroup/RadioGroup.tsx";
import { ShapeProblem } from "./ShapeProblem.tsx";

const Show = ({ onShow }: { onShow?: () => void }) =>
  onShow ? (
    <Button size="sm" onClick={onShow}>
      <Icon icon={LocateFixed} />
      Show
    </Button>
  ) : null;

const LeaveOut = ({
  onLeaveOut,
  children,
}: {
  onLeaveOut: () => void;
  children: string;
}) => (
  <Button variant="ghost" size="sm" onClick={onLeaveOut}>
    {children}
  </Button>
);

/** The words of a fix: the app's, or the SiteWords card's. */
const useWords = (labels: SiteLabels | undefined) =>
  useMemo(() => siteWords(labels), [labels]);

interface Worded {
  /** The app's words, in place of the defaults in the SiteWords card. */
  labels?: SiteLabels;
}

export interface OpenBoundaryProps extends Worded {
  /** How far apart its ends are, in metres. */
  gap: number;
  /** The widest gap, in metres, that the import closes by itself. */
  limit: number;
  /** Fly the map to the gap. */
  onShow?: () => void;
  /** The button is pointed at or focused: preview the closing edge on the map. */
  onPreview?: (on: boolean) => void;
  onClose: () => void;
  onLeaveOut: () => void;
}

/** A boundary that was never closed, and closing it. */
export function OpenBoundary({
  gap,
  limit,
  onShow,
  onPreview,
  onClose,
  onLeaveOut,
  labels,
}: OpenBoundaryProps) {
  const words = useWords(labels);
  const preview = (on: boolean) => () => onPreview?.(on);
  return (
    <ShapeProblem
      kind="defect"
      title={words["fix.openBoundary.title"]}
      actions={
        <>
          <Show onShow={onShow} />
          <Button
            variant="primary"
            size="sm"
            onPointerEnter={preview(true)}
            onPointerLeave={preview(false)}
            onFocus={preview(true)}
            onBlur={preview(false)}
            onClick={onClose}
          >
            {words["fix.openBoundary.action"]}
          </Button>
          <LeaveOut onLeaveOut={onLeaveOut}>
            {words["details.leaveOut"]}
          </LeaveOut>
        </>
      }
    >
      {words["fix.openBoundary.body"]({
        gap: formatLength(gap),
        limit: formatLength(limit),
      })}
    </ShapeProblem>
  );
}

/** One side of the place where a boundary crosses itself. */
export interface BoundaryPart {
  id: string;
  /** "A", as the map labels it. */
  letter: string;
  /** In square metres. */
  area: number;
}

export interface CrossingBoundaryProps extends Worded {
  /** Both parts, in any order. The larger is chosen first. */
  parts: readonly [BoundaryPart, BoundaryPart];
  /** The largest loop, in square metres, that the import removes by itself. */
  limit: number;
  /** The part chosen now, when the page draws it on the map. */
  chosenId?: string;
  onChoose?: (id: string) => void;
  onShow?: () => void;
  onKeep: (id: string) => void;
  onLeaveOut: () => void;
}

/** A boundary that crosses itself, and which part of it to keep. */
export function CrossingBoundary({
  parts,
  limit,
  chosenId,
  onChoose,
  onShow,
  onKeep,
  onLeaveOut,
  labels,
}: CrossingBoundaryProps) {
  const words = useWords(labels);
  const [larger, smaller] =
    parts[0].area >= parts[1].area ? parts : [parts[1], parts[0]];
  const [own, setOwn] = useState(larger.id);
  const chosen = parts.find((p) => p.id === (chosenId ?? own)) ?? larger;
  return (
    <ShapeProblem
      kind="defect"
      title={words["fix.crossing.title"]}
      choice={
        <RadioGroup
          label={<span className="sr-only">The part to keep</span>}
          value={chosen.id}
          onValueChange={(id) => {
            setOwn(id);
            onChoose?.(id);
          }}
        >
          {parts.map((part) => (
            <Radio
              key={part.id}
              value={part.id}
              description={part === larger ? "the larger part" : undefined}
            >
              {words["fix.crossing.keep"]({
                part: part.letter,
                area: formatArea(part.area),
              })}
            </Radio>
          ))}
        </RadioGroup>
      }
      actions={
        <>
          <Show onShow={onShow} />
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              onKeep(chosen.id);
            }}
          >
            Keep part {chosen.letter}
          </Button>
          <LeaveOut onLeaveOut={onLeaveOut}>
            {words["details.leaveOut"]}
          </LeaveOut>
        </>
      }
    >
      {words["fix.crossing.body"]({
        area: formatArea(smaller.area),
        limit: formatArea(limit),
      })}
    </ShapeProblem>
  );
}

export interface RepairDoneProps extends Worded {
  /**
   * What was done: a gap closed (its width, in metres), a loop removed where
   * the boundary crossed itself (its area, in square metres), or a hole that
   * crossed the outer edge cut at the edge.
   */
  repair?:
    | { kind: "gap"; gap: number }
    | { kind: "loop"; area: number }
    | { kind: "hole" };
  /** Any other repair, in the app's own sentence: "Repaired: part A was kept." */
  children?: string;
  onShow?: () => void;
  onUndo: () => void;
}

/** A repair that was made, by the import or by the person, and undoing it. */
export function RepairDone({
  repair,
  children,
  onShow,
  onUndo,
  labels,
}: RepairDoneProps) {
  const words = useWords(labels);
  return (
    <ShapeProblem
      kind="repair"
      actions={
        <>
          <Show onShow={onShow} />
          <Button variant="ghost" size="sm" onClick={onUndo}>
            <Icon icon={Undo2} />
            {words["fix.repairDone.undo"]}
          </Button>
        </>
      }
    >
      {repair?.kind === "gap"
        ? words["fix.repairDone.gap"]({ gap: formatLength(repair.gap) })
        : repair?.kind === "loop"
          ? words["fix.repairDone.loop"]({ area: formatArea(repair.area) })
          : repair?.kind === "hole"
            ? words["fix.repairDone.hole"]
            : children}
    </ShapeProblem>
  );
}

export interface ProposedMatchProps extends Worded {
  /** What it would replace on the current site: "Plot 2". */
  current: string;
  /** How much of it this shape covers, from 0 to 1: for an area. */
  overlap?: number;
  /**
   * For a line or a point, matched by distance in place of overlap: the
   * largest distance between the two shapes, in metres.
   */
  distance?: number;
  onConfirm: () => void;
  onChooseAnother: () => void;
  onMarkAsNew: () => void;
}

/** A shape that may be one the site already has. */
export function ProposedMatch({
  current,
  overlap = 0,
  distance,
  onConfirm,
  onChooseAnother,
  onMarkAsNew,
  labels,
}: ProposedMatchProps) {
  const words = useWords(labels);
  return (
    <ShapeProblem
      kind="match"
      title={words["fix.proposedMatch.title"]({ name: current })}
      actions={
        <>
          <Button variant="primary" size="sm" onClick={onConfirm}>
            Confirm match
          </Button>
          <Button size="sm" onClick={onChooseAnother}>
            Choose another
          </Button>
          <Button variant="ghost" size="sm" onClick={onMarkAsNew}>
            Mark as new
          </Button>
        </>
      }
    >
      {distance === undefined
        ? words["fix.proposedMatch.body"]({
            name: current,
            overlap: `${String(Math.round(overlap * 100))}%`,
          })
        : words["fix.proposedMatch.bodyDistance"]({
            name: current,
            distance: formatDistance(distance),
          })}
    </ShapeProblem>
  );
}

export interface ChoosingMatchProps extends Worded {
  /** What is being replaced: "Plot 2". */
  current: string;
  /** How the shapes are compared: by overlap (an area), or by distance (a line or a point). Default overlap. */
  by?: "overlap" | "distance";
  onCancel: () => void;
}

/** While another shape is being chosen, on the map or in the list. */
export function ChoosingMatch({
  current,
  by = "overlap",
  onCancel,
  labels,
}: ChoosingMatchProps) {
  const words = useWords(labels);
  return (
    <ShapeProblem
      kind="match"
      title={`${words["fix.choosingMatch.status"]({ name: current })}.`}
      actions={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      }
    >
      {words[
        by === "distance"
          ? "fix.choosingMatch.bodyDistance"
          : "fix.choosingMatch.body"
      ]({ name: current })}
    </ShapeProblem>
  );
}

export interface JoinedPlotProps extends Worded {
  /** The first and the last point, in the file's order: "BP-01" and "BP-12". */
  first: string;
  last: string;
  /** From the last point back to the first, in metres. */
  closing: number;
  onAccept: () => void;
  onChangePoints: () => void;
  onLeaveOut: () => void;
}

/** A plot made by joining points, until the person accepts it. */
export function JoinedPlot({
  first,
  last,
  closing,
  onAccept,
  onChangePoints,
  onLeaveOut,
  labels,
}: JoinedPlotProps) {
  const words = useWords(labels);
  return (
    <ShapeProblem
      kind="to-check"
      title={words["fix.joinedPlot.title"]}
      actions={
        <>
          <Button variant="primary" size="sm" onClick={onAccept}>
            Accept as plot
          </Button>
          <Button size="sm" onClick={onChangePoints}>
            Change points
          </Button>
          <Button variant="ghost" size="sm" onClick={onLeaveOut}>
            Leave the points out
          </Button>
        </>
      }
    >
      {words["fix.joinedPlot.body"]({
        first,
        last,
        closing: formatLength(closing),
      })}
    </ShapeProblem>
  );
}

/** Why a defect of the kind "other" can't be fixed here. */
export type OtherDefectReason =
  "too-few-corners" | "hole-cannot-be-cut" | "loop-in-a-hole";

const REASON = {
  "too-few-corners": "tooFewCorners",
  "hole-cannot-be-cut": "holeCannotBeCut",
} as const;

interface OtherDefectActions extends Worded {
  /** Fly the map to the shape. */
  onShow?: () => void;
  onLeaveOut: () => void;
}

export type OtherDefectProps = OtherDefectActions &
  (
    | {
        /** Why, when the app knows. Without one, it says the defect can't be fixed here. */
        reason?: Exclude<OtherDefectReason, "loop-in-a-hole">;
        limit?: never;
      }
    | {
        reason: "loop-in-a-hole";
        /**
         * The largest loop in a hole, in square metres, that the import
         * removes by itself, as the API sends it. Without one, the hole's
         * edge encloses no area. Never fill one in.
         */
        limit?: number;
      }
  );

/**
 * A defect that can't be repaired here: the only fix is to leave the shape
 * out. Give `ShapeDetails` `marks={[]}` while it is open.
 */
export function OtherDefect({
  reason,
  limit,
  onShow,
  onLeaveOut,
  labels,
}: OtherDefectProps) {
  const words = useWords(labels);
  const [title, body] = ((): [string, string] => {
    if (reason !== "loop-in-a-hole") {
      const key = reason ? REASON[reason] : "unknown";
      return [words[`fix.other.${key}.title`], words[`fix.other.${key}.body`]];
    }
    // With no limit from the API, the hole's edge encloses no area.
    if (limit === undefined)
      return [
        words["fix.other.loopInAHole.noArea.title"],
        words["fix.other.loopInAHole.noArea.body"],
      ];
    return [
      words["fix.other.loopInAHole.title"],
      words["fix.other.loopInAHole.body"]({ limit: formatArea(limit) }),
    ];
  })();
  return (
    <ShapeProblem
      kind="defect"
      title={title}
      actions={
        <>
          <Show onShow={onShow} />
          <LeaveOut onLeaveOut={onLeaveOut}>
            {words["details.leaveOut"]}
          </LeaveOut>
        </>
      }
    >
      {body}
    </ShapeProblem>
  );
}
