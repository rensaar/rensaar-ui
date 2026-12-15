"use client";

import { type LucideIcon, Monitor, Moon, Sun } from "lucide-react";
import { type ReactNode, useId } from "react";
import { Icon } from "../Icon/Icon.tsx";
import {
  Segment,
  SegmentedControl,
  type SegmentedControlProps,
} from "../SegmentedControl/SegmentedControl.tsx";
import { useTheme } from "../ThemeProvider/ThemeProvider.tsx";
import type { ThemePreference } from "../ThemeProvider/theme-script.ts";

/** In this order, always. */
export const themeOptions: readonly {
  value: ThemePreference;
  icon: LucideIcon;
}[] = [
  { value: "system", icon: Monitor },
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
];

const DEFAULT_LABELS: Record<ThemePreference, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

/** The three words, with the app's own in place of the defaults. */
export const themeWords = (
  labels?: Partial<Record<ThemePreference, string>>,
): Record<ThemePreference, string> => ({ ...DEFAULT_LABELS, ...labels });

export interface ThemeSwitchProps extends Omit<
  SegmentedControlProps,
  | "label"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "children"
  | "hideLabel"
  | "help"
  | "error"
  | "required"
> {
  /**
   * `icon` (default): icons alone, each word kept for screen readers, for a
   * footer or a menu. `label`: icons and words, where there is room.
   */
  display?: "icon" | "label";
  /** The group's name. Default "Theme"; on screen only with `display="label"`. */
  label?: ReactNode;
  /** The three choices' words, for another language. */
  labels?: Partial<Record<ThemePreference, string>>;
}

/**
 * System, Light and Dark. It reads and sets the choice through `useTheme()`,
 * so it needs a `ThemeProvider` above it. The provider shows its default
 * until the page has loaded, so the server's HTML and the first client
 * render agree.
 */
export function ThemeSwitch({
  display = "icon",
  label = "Theme",
  labels,
  name,
  ...props
}: ThemeSwitchProps) {
  // Two on a page, such as the sidebar and its sheet, must not share a name:
  // the browser would let only one of them show a choice.
  const generated = useId();
  const { theme, setTheme } = useTheme();
  const words = themeWords(labels);
  const iconOnly = display === "icon";
  return (
    <SegmentedControl
      {...props}
      label={label}
      hideLabel={iconOnly}
      name={name ?? generated}
      value={theme}
      onValueChange={(v) => {
        setTheme(v as ThemePreference);
      }}
    >
      {themeOptions.map((o) => (
        <Segment
          key={o.value}
          value={o.value}
          iconOnly={iconOnly}
          tooltip={iconOnly ? words[o.value] : undefined}
        >
          <Icon icon={o.icon} size="sm" />
          {iconOnly ? (
            <span className="sr-only">{words[o.value]}</span>
          ) : (
            words[o.value]
          )}
        </Segment>
      ))}
    </SegmentedControl>
  );
}
