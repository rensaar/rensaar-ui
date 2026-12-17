import type { MapTokens } from "./map-tokens.ts";

/** Draws one picture at the screen's pixel ratio. */
function paint(
  width: number,
  height: number,
  ratio: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("The map needs a 2D canvas for its markers");
  ctx.scale(canvas.width / width, canvas.height / height);
  draw(ctx);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/** One tile of the 45° lines that fill an obstacle. */
export function hatchImage(t: MapTokens, ratio: number): ImageData {
  // The lines are map-hatch-spacing apart, measured across them. The tile is
  // rounded to whole pixels, or a seam would show between tiles.
  const side =
    Math.round(t.number("map-hatch-spacing") * Math.SQRT2 * ratio) / ratio;
  return paint(side, side, ratio, (ctx) => {
    ctx.strokeStyle = t.color("color-map-obstacle-hatch");
    ctx.lineWidth = t.number("map-line-width-thin");
    ctx.beginPath();
    for (const x of [-side, 0, side]) {
      ctx.moveTo(x - side, 2 * side);
      ctx.lineTo(x + 2 * side, -side);
    }
    ctx.stroke();
  });
}

const attr = (el: Element, name: string) =>
  Number.parseFloat(el.getAttribute(name) ?? "0") || 0;

/** A Lucide icon's parts as one path, read from the icon as React drew it. */
function glyphPath(svg: Element): Path2D {
  const path = new Path2D();
  for (const el of svg.children) {
    const part = new Path2D(
      el.localName === "path" ? (el.getAttribute("d") ?? "") : undefined,
    );
    if (el.localName === "circle")
      part.arc(attr(el, "cx"), attr(el, "cy"), attr(el, "r"), 0, 2 * Math.PI);
    if (el.localName === "rect")
      part.roundRect(
        attr(el, "x"),
        attr(el, "y"),
        attr(el, "width"),
        attr(el, "height"),
        attr(el, "rx"),
      );
    if (el.localName === "line") {
      part.moveTo(attr(el, "x1"), attr(el, "y1"));
      part.lineTo(attr(el, "x2"), attr(el, "y2"));
    }
    path.addPath(part);
  }
  return path;
}

export type MarkerTone = "neutral" | "danger" | "warning" | "success";

const DISC = {
  neutral: "color-map-marker",
  danger: "color-map-marker-danger",
  warning: "color-map-marker-warning",
  success: "color-map-marker-success",
} as const;

/** The size Lucide draws its icons at. */
const LUCIDE = 24;

/** A marker: a casing rim, a white ring, a disc in its colour and a glyph. */
export function markerImage(
  t: MapTokens,
  tone: MarkerTone,
  svg: Element,
  ratio: number,
): ImageData {
  const size = t.number("map-marker-size");
  const rim = size / 2;
  const ring = rim - t.number("map-line-width-hair");
  const disc = ring - t.number("map-casing-width");
  return paint(size, size, ratio, (ctx) => {
    ctx.translate(rim, rim);
    for (const [radius, name] of [
      [rim, "color-map-casing"],
      [ring, "color-map-label"],
      [disc, DISC[tone]],
    ] as const) {
      ctx.fillStyle = t.color(name);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      ctx.fill();
    }
    const glyph = t.number("icon-xs") / LUCIDE;
    ctx.scale(glyph, glyph);
    ctx.translate(-LUCIDE / 2, -LUCIDE / 2);
    ctx.strokeStyle = t.color(
      tone === "warning"
        ? "color-map-marker-glyph-on-warning"
        : "color-map-label",
    );
    ctx.lineWidth = attr(svg, "stroke-width");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(glyphPath(svg));
  });
}

/** The selected shape's name tag: it stretches to the words on it. */
export function tagImage(t: MapTokens, ratio: number) {
  const height = t.number("map-marker-size");
  const corner = t.number("radius-sm") / 2;
  const edge = t.number("map-casing-width");
  const side = t.number("space-3");
  const width = 2 * side + corner;
  const data = paint(width, height, ratio, (ctx) => {
    ctx.fillStyle = t.color("color-map-casing");
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, corner + edge / 2);
    ctx.fill();
    ctx.fillStyle = t.color("color-map-selection");
    ctx.beginPath();
    ctx.roundRect(
      edge,
      edge,
      width - 2 * edge,
      height - 2 * edge,
      corner - edge / 2,
    );
    ctx.fill();
  });
  const text = t.number("font-size-xs");
  const pad = (height - text) / 2;
  const px = (n: number) => n * ratio;
  return {
    data,
    options: {
      pixelRatio: ratio,
      stretchX: [[px(side), px(width - side)]] as [number, number][],
      stretchY: [[px(height / 2 - edge), px(height / 2 + edge)]] as [
        number,
        number,
      ][],
      content: [
        px(side - edge),
        px(pad),
        px(width - side + edge),
        px(height - pad),
      ] as [number, number, number, number],
    },
  };
}
