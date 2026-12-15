"use client";

import {
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "../../lib/cn.ts";

export interface SliderMark {
  value: number;
  label: ReactNode;
}

interface SharedProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "defaultValue" | "onChange"
> {
  /** What is being set: "Ground coverage ratio". */
  label: string;
  min?: number;
  max?: number;
  /** One step of an arrow key. Page Up and Page Down move ten. Default 1. */
  step?: number;
  /** A few points along the scale, in order. */
  marks?: SliderMark[];
  /** The value as people read it, with its unit: "25°". Default: the number. */
  format?: (value: number) => string;
  /** The value as a screen reader says it: "25 degrees". Default: `format`. */
  valueText?: (value: number) => string;
  /** Hide the value beside the label, when a `NumberInput` next to the slider shows it. */
  hideValue?: boolean;
  disabled?: boolean;
  /** In a form, the value is sent under this name; a range sends two. */
  name?: string;
}

export interface SliderProps extends SharedProps {
  value?: number;
  defaultValue?: number;
  /** Called at every step of a drag. */
  onValueChange?: (value: number) => void;
  /** Called once a change is finished: on letting go, or on a key. */
  onValueCommit?: (value: number) => void;
}

/**
 * A value along a scale, where the rough position matters more than the exact
 * figure. When the figure matters too, put a small `NumberInput` beside it.
 */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  ...props
}: SliderProps) {
  const [inner, setInner] = useState(defaultValue ?? props.min ?? 0);
  const current = value ?? inner;
  return (
    <Track
      {...props}
      values={[current]}
      names={[props.label]}
      onMove={([next = current]) => {
        if (value === undefined) setInner(next);
        onValueChange?.(next);
      }}
      onCommit={([next = current]) => {
        onValueCommit?.(next);
      }}
    />
  );
}

export interface RangeSliderProps extends SharedProps {
  /** From and to. */
  value?: [number, number];
  /** Default: the whole scale. */
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  onValueCommit?: (value: [number, number]) => void;
  /** The first thumb's name. Default "<label> from". */
  fromLabel?: string;
  /** The second thumb's name. Default "<label> to". */
  toLabel?: string;
}

/** A range along a scale: two thumbs that can't cross. */
export function RangeSlider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  fromLabel,
  toLabel,
  ...props
}: RangeSliderProps) {
  const { label, min = 0, max = 100 } = props;
  const [inner, setInner] = useState<[number, number]>(
    defaultValue ?? [min, max],
  );
  const current = value ?? inner;
  const pair = (next: number[]): [number, number] => [
    next[0] ?? current[0],
    next[1] ?? current[1],
  ];
  return (
    <Track
      {...props}
      values={current}
      names={[fromLabel ?? `${label} from`, toLabel ?? `${label} to`]}
      onMove={(next) => {
        if (value === undefined) setInner(pair(next));
        onValueChange?.(pair(next));
      }}
      onCommit={(next) => {
        onValueCommit?.(pair(next));
      }}
    />
  );
}

/** Decimal places, also of a number written as 1e-7. */
function decimals(n: number): number {
  const [digits = "", exponent = "0"] = String(n).split("e");
  return Math.max(0, (digits.split(".")[1] ?? "").length - Number(exponent));
}

interface TrackProps extends SharedProps {
  values: number[];
  names: string[];
  onMove: (values: number[]) => void;
  onCommit: (values: number[]) => void;
}

function Track({
  label,
  min = 0,
  max = 100,
  step = 1,
  marks,
  format = String,
  valueText = format,
  hideValue = false,
  disabled = false,
  name,
  values,
  names,
  onMove,
  onCommit,
  className,
  ...props
}: TrackProps) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLSpanElement | null)[]>([]);
  /**
   * The thumb being dragged, how far from its middle it was taken, and the
   * values before and now. No thumb yet: two lie in one place, and the first
   * move says which.
   */
  const drag = useRef<{
    thumb: number | undefined;
    offset: number;
    before: number[];
    values: number[];
  }>(undefined);
  const percent = (v: number) =>
    max > min ? Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100)) : 0;
  const places = Math.max(decimals(step), decimals(min));

  /** The values with one thumb at the step nearest `to`, short of the other. */
  const moved = (from: number[], thumb: number, to: number): number[] => {
    const low = from[thumb - 1] ?? min;
    const high = from[thumb + 1] ?? max;
    const stepped = Number(
      (min + Math.round((to - min) / step) * step).toFixed(places),
    );
    const next = [...from];
    next[thumb] = Math.min(high, Math.max(low, stepped));
    return next;
  };
  const at = (event: PointerEvent): number => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width === 0) return min;
    return min + ((event.clientX - box.left) / box.width) * (max - min);
  };

  function dragTo(event: PointerEvent) {
    if (!drag.current) return;
    const to = at(event) - drag.current.offset;
    const [low = min] = drag.current.values;
    if (drag.current.thumb === undefined && to !== low) {
      drag.current.thumb = to < low ? 0 : 1;
      thumbs.current[drag.current.thumb]?.focus();
    }
    const { thumb } = drag.current;
    if (thumb === undefined) return;
    const next = moved(drag.current.values, thumb, to);
    if (next.every((v, i) => v === drag.current?.values[i])) return;
    drag.current.values = next;
    onMove(next);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0) return;
    const to = at(event);
    const distance = values.map((v) => Math.abs(v - to));
    const nearest = distance.indexOf(Math.min(...distance));
    const together = values.length > 1 && values[0] === values[1];
    // Taken by its edge, a thumb doesn't jump to the pointer.
    const held = thumbs.current.findIndex((el) => el === event.target);
    const near = held < 0 ? nearest : held;
    const thumb = together ? undefined : near;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    thumbs.current[near]?.focus();
    drag.current = {
      thumb,
      offset: held < 0 ? 0 : to - (values[held] ?? to),
      before: values,
      values,
    };
    dragTo(event);
  }

  function finish() {
    if (!drag.current) return;
    const { before, values: reached } = drag.current;
    drag.current = undefined;
    if (reached.some((v, i) => v !== before[i])) onCommit(reached);
  }

  function handleKeys(event: KeyboardEvent, thumb: number) {
    // Alt and the left arrow is the browser's Back.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const value = values[thumb] ?? min;
    const to = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      PageUp: value + step * 10,
      PageDown: value - step * 10,
      Home: min,
      End: max,
    }[event.key];
    if (disabled || to === undefined) return;
    event.preventDefault();
    const next = moved(values, thumb, to);
    if (next[thumb] === value) return;
    onMove(next);
    onCommit(next);
  }

  const from = values.length > 1 ? percent(values[0] ?? min) : 0;
  const to = percent(values.at(-1) ?? min);
  return (
    <div
      className={cn(
        "grid gap-2 font-sans",
        disabled && "opacity-disabled",
        className,
      )}
      {...props}
    >
      <div className="flex items-baseline gap-2">
        <span
          id={`${id}-label`}
          aria-disabled={disabled || undefined}
          className="flex-1 text-field-label text-strong"
        >
          {label}
        </span>
        {hideValue ? null : (
          <span
            aria-disabled={disabled || undefined}
            className="text-md font-medium text-strong tabular-nums"
          >
            {values.map(format).join(" – ")}
          </span>
        )}
      </div>
      <div
        ref={track}
        role={values.length > 1 ? "group" : undefined}
        aria-labelledby={values.length > 1 ? `${id}-label` : undefined}
        onPointerDown={start}
        onPointerMove={dragTo}
        onPointerUp={finish}
        onPointerCancel={finish}
        className={cn(
          "relative h-slider-thumb touch-none select-none",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        <span className="absolute inset-x-0 top-1/2 h-slider-track -translate-y-1/2 rounded-full bg-muted shadow-switch-track" />
        <span
          className={cn(
            "absolute top-1/2 h-slider-track -translate-y-1/2 rounded-full",
            disabled ? "bg-rule-control" : "bg-brand",
          )}
          style={{ left: `${String(from)}%`, right: `${String(100 - to)}%` }}
        />
        {values.map((value, thumb) => (
          <span
            key={names[thumb]}
            ref={(el) => {
              thumbs.current[thumb] = el;
            }}
            role="slider"
            tabIndex={disabled ? undefined : 0}
            aria-label={names[thumb]}
            aria-valuemin={values[thumb - 1] ?? min}
            aria-valuemax={values[thumb + 1] ?? max}
            aria-valuenow={value}
            aria-valuetext={valueText(value)}
            aria-disabled={disabled || undefined}
            onKeyDown={(event) => {
              handleKeys(event, thumb);
            }}
            style={{ left: `${String(percent(value))}%` }}
            className={cn(
              "absolute top-1/2 size-slider-thumb -translate-1/2 rounded-full bg-surface-thumb shadow-thumb outline-hidden transition-shadow",
              // Its own: the shared area would move it out of its place.
              "before:absolute before:top-1/2 before:left-1/2 before:size-target-compact before:-translate-1/2 pointer-coarse:before:size-touch",
              !disabled &&
                "cursor-grab hover:shadow-thumb-hover focus-visible:shadow-thumb-focus active:cursor-grabbing",
            )}
          />
        ))}
      </div>
      {marks ? (
        <div
          aria-hidden="true"
          aria-disabled={disabled || undefined}
          className="relative h-4 text-xs text-muted tabular-nums"
        >
          {marks.map((mark, index) => (
            <span
              key={mark.value}
              style={{ left: `${String(percent(mark.value))}%` }}
              className={cn(
                "absolute whitespace-nowrap",
                index > 0 &&
                  (index === marks.length - 1
                    ? "-translate-x-full"
                    : "-translate-x-1/2"),
              )}
            >
              {mark.label}
            </span>
          ))}
        </div>
      ) : null}
      {name
        ? values.map((value, thumb) => (
            <input
              key={names[thumb]}
              type="hidden"
              name={name}
              value={value}
              disabled={disabled}
            />
          ))
        : null}
    </div>
  );
}
