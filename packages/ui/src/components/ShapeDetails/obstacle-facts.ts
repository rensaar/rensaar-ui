import type { ObstacleType, SiteShape } from "../Map/types.ts";

/** What a person can change on a shape. */
export type ShapeFacts = Partial<
  Pick<
    SiteShape,
    "use" | "name" | "obstacleType" | "height" | "width" | "voltage" | "current"
  >
>;

const WIDE: readonly (ObstacleType | undefined)[] = ["road", "stream", "canal"];

/** A road, stream or canal drawn as a line may have a width. */
export const takesWidth = (shape: SiteShape, type = shape.obstacleType) =>
  (shape.geometry.type === "LineString" ||
    shape.geometry.type === "MultiLineString") &&
  WIDE.includes(type);

export const takesVoltage = (type: ObstacleType | undefined) =>
  type === "transmission-line";

/** The facts that a change of type leaves without a meaning. Height always stays. */
export function factsLost(shape: SiteShape, type: ObstacleType) {
  const lost: ShapeFacts = {};
  const words: string[] = [];
  if (takesVoltage(shape.obstacleType) && !takesVoltage(type)) {
    lost.voltage = shape.voltage;
    lost.current = shape.current ?? "AC";
    words.push(
      `voltage (${shape.voltage === undefined ? "not known" : `${String(shape.voltage)} kV`})`,
      `current (${lost.current})`,
    );
  }
  if (shape.width !== undefined && !takesWidth(shape, type)) {
    lost.width = shape.width;
    words.push(`width (${String(shape.width)} m)`);
  }
  return words.length > 0 ? { facts: lost, words } : undefined;
}
