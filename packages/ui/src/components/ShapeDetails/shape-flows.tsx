"use client";

import { useState } from "react";
import { LocateFixed, Undo2 } from "lucide-react";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { formatArea, formatLength } from "../Map/describe.ts";
import { Radio, RadioGroup } from "../RadioGroup/RadioGroup.tsx";
import { ShapeProblem } from "./ShapeProblem.tsx";

const Show = ({ onShow }: { onShow?: () => void }) =>
  onShow ? (
    <Button size="sm" onClick={onShow}>
      <Icon icon={LocateFixed} />
      Show
    </Button>
  ) : null;

const LeaveOut = ({ onLeaveOut }: { onLeaveOut: () => void }) => (
  <Button variant="ghost" size="sm" onClick={onLeaveOut}>
    Leave out
  </Button>
);

export interface OpenBoundaryProps {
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
}: OpenBoundaryProps) {
  const preview = (on: boolean) => () => onPreview?.(on);
  return (
    <ShapeProblem
      kind="defect"
      title="The boundary is open."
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
            Close with a straight line
          </Button>
          <LeaveOut onLeaveOut={onLeaveOut} />
        </>
      }
    >
      Its ends are {formatLength(gap)} apart, more than the{" "}
      {formatLength(limit)} that closes by itself.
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

export interface CrossingBoundaryProps {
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
}: CrossingBoundaryProps) {
  const [larger, smaller] =
    parts[0].area >= parts[1].area ? parts : [parts[1], parts[0]];
  const [own, setOwn] = useState(larger.id);
  const chosen = parts.find((p) => p.id === (chosenId ?? own)) ?? larger;
  return (
    <ShapeProblem
      kind="defect"
      title="The boundary crosses itself."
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
              description={`${formatArea(part.area)}${part === larger ? " · the larger part" : ""}`}
            >
              Keep part {part.letter}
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
          <LeaveOut onLeaveOut={onLeaveOut} />
        </>
      }
    >
      The loop is {formatArea(smaller.area)}, more than the {formatArea(limit)}{" "}
      that is removed by itself.
    </ShapeProblem>
  );
}

export interface RepairDoneProps {
  /** What was done, in a sentence: "a 0.6 m² loop was removed where the boundary crossed itself." */
  children: string;
  onShow?: () => void;
  onUndo: () => void;
}

/** A repair that was made, by the import or by the person, and undoing it. */
export function RepairDone({ children, onShow, onUndo }: RepairDoneProps) {
  return (
    <ShapeProblem
      kind="repair"
      title="Repaired:"
      actions={
        <>
          <Show onShow={onShow} />
          <Button variant="ghost" size="sm" onClick={onUndo}>
            <Icon icon={Undo2} />
            Undo repair
          </Button>
        </>
      }
    >
      {children}
    </ShapeProblem>
  );
}

export interface ProposedMatchProps {
  /** What it would replace on the current site: "Plot 2". */
  current: string;
  /** How much of it this shape covers, from 0 to 1. */
  overlap: number;
  onConfirm: () => void;
  onChooseAnother: () => void;
  onMarkAsNew: () => void;
}

/** A shape that may be one the site already has. */
export function ProposedMatch({
  current,
  overlap,
  onConfirm,
  onChooseAnother,
  onMarkAsNew,
}: ProposedMatchProps) {
  return (
    <ShapeProblem
      kind="match"
      title={`Proposed: ${current}, corrected.`}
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
      It overlaps the current {current} by {Math.round(overlap * 100)}%.
      Confirm, choose another, or mark it as new.
    </ShapeProblem>
  );
}

export interface ChoosingMatchProps {
  /** What is being replaced: "Plot 2". */
  current: string;
  onCancel: () => void;
}

/** While another shape is being chosen, on the map or in the list. */
export function ChoosingMatch({ current, onCancel }: ChoosingMatchProps) {
  return (
    <ShapeProblem
      kind="match"
      title={`Choosing a shape for ${current}.`}
      actions={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      }
    >
      Click or tap a shape on the map, or pick a row in the list. Each shows how
      much it overlaps {current} now.
    </ShapeProblem>
  );
}

export interface JoinedPlotProps {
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
}: JoinedPlotProps) {
  return (
    <ShapeProblem
      kind="to-check"
      title="Check this plot."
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
      It joins {first} to {last} in file order, and closes from {last} back to{" "}
      {first} ({formatLength(closing)}). The points stay in the draft as
      uploaded.
    </ShapeProblem>
  );
}
