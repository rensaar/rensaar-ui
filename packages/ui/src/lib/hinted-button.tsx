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

/**
 * A button's focus handler for one inside a dialog: the dialog focuses it as
 * it opens, which isn't someone asking what it does, so its tooltip waits for
 * the next time.
 */
export function useQuietFirstFocus(
  onFocus?: (event: FocusEvent<HTMLButtonElement>) => void,
): (event: FocusEvent<HTMLButtonElement>) => void {
  const settled = useRef(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      settled.current = true;
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, []);
  return (event) => {
    onFocus?.(event);
    if (!settled.current) event.preventDefault();
  };
}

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
  const quiet = useQuietFirstFocus(onFocus);
  return (
    <TooltipProvider>
      <Tooltip content={label}>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={label}
          {...props}
          onFocus={quiet}
        >
          <Icon icon={icon} />
        </Button>
      </Tooltip>
    </TooltipProvider>
  );
}
