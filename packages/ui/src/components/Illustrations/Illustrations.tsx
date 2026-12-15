import type { ComponentPropsWithRef, SVGProps } from "react";
import { component } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";

export type IllustrationProps = Omit<ComponentPropsWithRef<"svg">, "children">;

/** A drawing on the set's 160 by 120 frame. Decorative unless it has a name. */
function Art({
  className,
  "aria-label": label,
  ...props
}: ComponentPropsWithRef<"svg">) {
  return (
    <svg
      viewBox="0 0 160 120"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={cn("block h-auto w-full", className)}
      {...props}
    />
  );
}

/** The set's line: rounded, thinner than an icon's because the art is larger. */
const line: SVGProps<SVGPathElement> = {
  className: "fill-none stroke-illo-line",
  strokeWidth: component["illo-stroke"],
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
const dashed: SVGProps<SVGPathElement> = {
  className: "fill-none stroke-illo-line opacity-illo-dash",
  strokeWidth: component["illo-stroke"],
  strokeDasharray: component["illo-dash"],
};

/** A filled rectangle with the set's outline. */
function Box({
  className = "fill-illo-fill",
  ...box
}: Pick<
  SVGProps<SVGRectElement>,
  "className" | "x" | "y" | "width" | "height" | "rx"
>) {
  return (
    <rect
      {...box}
      className={cn(className, "stroke-illo-line")}
      strokeWidth={component["illo-stroke"]}
      strokeLinejoin="round"
    />
  );
}

/** Rows of panels in the sun. */
export function SolarFieldArt(props: IllustrationProps) {
  return (
    <Art {...props}>
      <ellipse className="fill-illo-fill-2" cx="80" cy="100" rx="70" ry="10" />
      <circle className="fill-illo-sun" cx="128" cy="24" r="11" />
      <Box x="20" y="46" width="28" height="11" rx="1.5" />
      <path {...line} d="M34 57 V61" />
      <Box
        className="fill-illo-accent"
        x="51"
        y="46"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M65 57 V61" />
      <Box
        className="fill-illo-accent"
        x="82"
        y="46"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M96 57 V61" />
      <Box
        className="fill-illo-accent"
        x="113"
        y="46"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M127 57 V61" />
      <Box
        className="fill-illo-accent"
        x="20"
        y="63"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M34 74 V78" />
      <Box
        className="fill-illo-accent"
        x="51"
        y="63"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M65 74 V78" />
      <Box
        className="fill-illo-accent"
        x="82"
        y="63"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M96 74 V78" />
      <Box
        className="fill-illo-accent"
        x="113"
        y="63"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M127 74 V78" />
      <Box
        className="fill-illo-accent"
        x="20"
        y="80"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M34 91 V95" />
      <Box
        className="fill-illo-accent"
        x="51"
        y="80"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M65 91 V95" />
      <Box
        className="fill-illo-accent"
        x="82"
        y="80"
        width="28"
        height="11"
        rx="1.5"
      />
      <path {...line} d="M96 91 V95" />
      <Box x="113" y="80" width="28" height="11" rx="1.5" />
      <path {...line} d="M127 91 V95" />
      <path {...line} d="M12 100 H148" />
    </Art>
  );
}

/** A site boundary filled with tables. */
export function SiteBoundaryArt(props: IllustrationProps) {
  return (
    <Art {...props}>
      <rect
        className="fill-illo-fill-2"
        x="14"
        y="14"
        width="132"
        height="92"
        rx="8"
      />
      <path {...dashed} d="M30 30 L128 22 L136 92 L40 100 Z" />
      <rect
        className="fill-illo-accent"
        x="44"
        y="38"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="64"
        y="38"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="84"
        y="38"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="104"
        y="38"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="44"
        y="52"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="64"
        y="52"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="84"
        y="52"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="104"
        y="52"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="44"
        y="66"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="64"
        y="66"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="84"
        y="66"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="104"
        y="66"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="44"
        y="80"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="64"
        y="80"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="84"
        y="80"
        width="16"
        height="7"
        rx="1"
      />
      <rect
        className="fill-illo-accent"
        x="104"
        y="80"
        width="16"
        height="7"
        rx="1"
      />
      <circle
        {...(line as SVGProps<SVGCircleElement>)}
        className="fill-illo-fill stroke-illo-line"
        cx="128"
        cy="22"
        r="7"
      />
      <circle className="fill-illo-accent" cx="128" cy="22" r="2.5" />
    </Art>
  );
}

/** An inverter station. */
export function InverterArt(props: IllustrationProps) {
  return (
    <Art {...props}>
      <ellipse className="fill-illo-fill-2" cx="80" cy="100" rx="56" ry="10" />
      <Box x="46" y="30" width="68" height="66" rx="6" />
      <rect
        className="fill-illo-fill-2"
        x="56"
        y="40"
        width="48"
        height="16"
        rx="3"
      />
      <path
        className="fill-illo-accent"
        d="M84 62 L72 80 H82 L76 94 L92 72 H82 L88 62 Z"
      />
      <path {...line} d="M30 56 H46 M114 56 H130" />
      <circle className="fill-illo-accent" cx="30" cy="56" r="3" />
      <circle className="fill-illo-accent" cx="130" cy="56" r="3" />
    </Art>
  );
}

/** A battery container. */
export function BatteryArt(props: IllustrationProps) {
  return (
    <Art {...props}>
      <ellipse className="fill-illo-fill-2" cx="80" cy="100" rx="64" ry="10" />
      <Box x="24" y="40" width="112" height="56" rx="6" />
      <rect
        className="fill-illo-accent"
        x="34"
        y="52"
        width="20"
        height="32"
        rx="2"
      />
      <rect
        className="fill-illo-accent"
        x="58"
        y="52"
        width="20"
        height="32"
        rx="2"
      />
      <rect
        className="fill-illo-accent"
        x="82"
        y="52"
        width="20"
        height="32"
        rx="2"
      />
      <Box
        className="fill-illo-fill-2"
        x="106"
        y="52"
        width="20"
        height="32"
        rx="2"
      />
      <path {...line} d="M40 40 V30 M120 40 V30" />
      <circle className="fill-illo-sun" cx="80" cy="24" r="6" />
    </Art>
  );
}

/** Cables from the tables to the inverter. */
export function CableRouteArt(props: IllustrationProps) {
  return (
    <Art {...props}>
      <rect
        className="fill-illo-fill-2"
        x="16"
        y="18"
        width="128"
        height="84"
        rx="8"
      />
      <rect
        className="fill-illo-accent"
        x="28"
        y="30"
        width="22"
        height="9"
        rx="1.5"
      />
      <rect
        className="fill-illo-accent"
        x="28"
        y="46"
        width="22"
        height="9"
        rx="1.5"
      />
      <rect
        className="fill-illo-accent"
        x="28"
        y="62"
        width="22"
        height="9"
        rx="1.5"
      />
      <rect
        className="fill-illo-accent"
        x="28"
        y="78"
        width="22"
        height="9"
        rx="1.5"
      />
      <path
        {...line}
        d="M50 34 H72 V82 M50 50 H72 M50 66 H72 M50 82 H72 M72 58 H104"
      />
      <Box x="104" y="46" width="28" height="24" rx="3" />
      <path
        className="fill-illo-accent"
        d="M120 50 L112 60 H118 L114 68 L124 56 H118 L122 50 Z"
      />
    </Art>
  );
}

/** A page with nothing found on it, for an onboarding or error page. A filtered list uses the icon tile instead. */
export function NoResultsArt(props: IllustrationProps) {
  return (
    <Art {...props}>
      <rect
        className="fill-illo-fill-2"
        x="22"
        y="22"
        width="92"
        height="72"
        rx="8"
      />
      <path {...dashed} d="M36 38 H98 M36 52 H86 M36 66 H76" />
      <circle
        {...(line as SVGProps<SVGCircleElement>)}
        className="fill-illo-fill stroke-illo-line"
        cx="104"
        cy="72"
        r="22"
      />
      <path
        {...line}
        d="M120 88 L138 106"
        strokeWidth={component["illo-stroke-heavy"]}
      />
      <path {...line} d="M96 64 L112 80 M112 64 L96 80" />
    </Art>
  );
}

/** A finished export. */
export function ExportDoneArt(props: IllustrationProps) {
  return (
    <Art {...props}>
      <Box
        className="fill-illo-fill-2"
        x="40"
        y="14"
        width="64"
        height="84"
        rx="6"
      />
      <path {...line} d="M52 32 H92 M52 44 H86 M52 56 H90" />
      <circle className="fill-illo-accent" cx="106" cy="84" r="20" />
      <path
        {...line}
        className="fill-none stroke-current text-on-brand"
        strokeWidth={component["illo-stroke-bold"]}
        d="M97 84 L104 91 L116 78"
      />
    </Art>
  );
}
