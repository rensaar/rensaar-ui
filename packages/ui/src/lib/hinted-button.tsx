"use client";

import {
  type ComponentPropsWithRef,
  type FocusEvent,
  useEffect,
  useRef,
} from "react";
import { type LucideIcon, X } from "lucide-react";
import { Button } from "../components/Button/Button.tsx";
import { Icon } from "../components/Icon/Icon.tsx";
import { Tooltip, TooltipProvider } from "../components/Tooltip/Tooltip.tsx";

interface HintedButtonProps extends Omit<
  ComponentPropsWithRef<typeof Button>,
  "children" | "iconOnly" | "variant" | "size" | "aria-label"
> {
  label: string;
  icon?: LucideIcon;
}

/**
 * A small icon button inside another component, such as a dialog's close
 * button: its name, and a tooltip with the same word for people looking at it.
 */
export function HintedButton({
  label,
  icon = X,
  onFocus,
  ...props
}: HintedButtonProps) {
  // A dialog focuses this button as it opens. That isn't someone asking what
  // the button does, so the tooltip waits for the next time.
  const settled = useRef(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      settled.current = true;
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <TooltipProvider>
      <Tooltip content={label}>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={label}
          {...props}
          onFocus={(event: FocusEvent<HTMLButtonElement>) => {
            onFocus?.(event);
            if (!settled.current) event.preventDefault();
          }}
        >
          <Icon icon={icon} />
        </Button>
      </Tooltip>
    </TooltipProvider>
  );
}
