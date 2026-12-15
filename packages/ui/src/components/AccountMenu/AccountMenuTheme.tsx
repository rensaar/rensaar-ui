"use client";

import { DropdownMenu as Primitive } from "radix-ui";
import { type KeyboardEvent, useContext, useId } from "react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { MenuSheetContext } from "../Menu/menu-sheet-context.ts";
import {
  segmentClasses,
  trackClasses,
} from "../SegmentedControl/segment-classes.ts";
import { useTheme } from "../ThemeProvider/ThemeProvider.tsx";
import type { ThemePreference } from "../ThemeProvider/theme-script.ts";
import {
  themeOptions,
  themeWords,
  ThemeSwitch,
  type ThemeSwitchProps,
} from "../ThemeSwitch/ThemeSwitch.tsx";
import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";

/** Left and right move between the three, as up and down do in the menu. */
function moveSideways(event: KeyboardEvent<HTMLDivElement>) {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  const all = [
    ...event.currentTarget.querySelectorAll<HTMLElement>(
      '[role="menuitemradio"]',
    ),
  ];
  const at = all.indexOf(event.target as HTMLElement);
  all[at + step]?.focus();
  event.preventDefault();
}

/**
 * The theme's row in an `AccountMenu`: System, Light and Dark as icons. The
 * menu stays open. It needs a `ThemeProvider` above it.
 */
export function AccountMenuTheme({
  label = "Theme",
  labels,
}: Pick<ThemeSwitchProps, "label" | "labels">) {
  const inSheet = useContext(MenuSheetContext);
  const labelId = useId();
  const { theme, setTheme } = useTheme();
  const words = themeWords(labels);
  const row =
    "flex items-center justify-between gap-3 px-2 py-1 text-md text-default";
  if (inSheet)
    return (
      <div className={cn(row, "min-h-touch")}>
        <span aria-hidden="true">{label}</span>
        <ThemeSwitch label={label} labels={labels} />
      </div>
    );
  return (
    <div role="presentation" className={row}>
      <span id={labelId} aria-hidden="true">
        {label}
      </span>
      <TooltipProvider>
        <Primitive.RadioGroup
          aria-labelledby={labelId}
          value={theme}
          onValueChange={(v) => {
            setTheme(v as ThemePreference);
          }}
          onKeyDown={moveSideways}
          className={trackClasses}
        >
          {themeOptions.map((o) => (
            <Tooltip key={o.value} content={words[o.value]}>
              <Primitive.RadioItem
                value={o.value}
                aria-label={words[o.value]}
                // Choosing a theme is worth seeing: the menu stays.
                onSelect={(event) => {
                  event.preventDefault();
                }}
                className={cn(
                  segmentClasses(true),
                  "outline-hidden data-highlighted:text-strong data-[state=checked]:bg-surface-thumb data-[state=checked]:text-strong data-[state=checked]:shadow-thumb focus-visible:focus-outline",
                )}
              >
                <Icon icon={o.icon} size="sm" />
              </Primitive.RadioItem>
            </Tooltip>
          ))}
        </Primitive.RadioGroup>
      </TooltipProvider>
    </div>
  );
}
