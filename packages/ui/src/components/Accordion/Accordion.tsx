"use client";

import {
  type ComponentPropsWithRef,
  createContext,
  type ReactNode,
  useContext,
} from "react";
import { ChevronDown } from "lucide-react";
import { Accordion as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

const FlushContext = createContext(false);

export interface AccordionProps extends Omit<
  ComponentPropsWithRef<"div">,
  "defaultValue" | "dir"
> {
  /** The open items, for a controlled accordion. */
  value?: string[];
  /** The items open at first. Default: none. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** No frame, for help pages and FAQs. */
  flush?: boolean;
}

/**
 * Sections that open and close, to keep a long page or panel easy to scan.
 * Several can be open at once. For steps in order use a `Stepper`. Don't put
 * one inside another.
 */
export function Accordion({
  flush = false,
  className,
  ...props
}: AccordionProps) {
  return (
    <FlushContext value={flush}>
      <Primitive.Root
        type="multiple"
        {...props}
        className={cn(
          "font-sans text-md text-default",
          !flush &&
            "overflow-hidden rounded-md border border-default bg-surface",
          className,
        )}
      />
    </FlushContext>
  );
}

export interface AccordionItemProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Item>,
  "title" | "disabled"
> {
  /** Unique in the accordion. */
  value: string;
  title: ReactNode;
  /** What is inside, so that people needn't open it: "4 inverters · 1.24 DC/AC". */
  summary?: ReactNode;
  /** It can't be opened yet. Say why in the `summary`. */
  disabled?: boolean;
  /** The title's heading level on the page. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** One section: its title is a button in a heading. */
export function AccordionItem({
  title,
  summary,
  disabled = false,
  headingLevel = 3,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const flush = useContext(FlushContext);
  const Heading = `h${String(headingLevel)}` as "h3";
  return (
    <Primitive.Item
      {...props}
      className={cn("not-first:border-t not-first:border-default", className)}
    >
      <Primitive.Header asChild>
        <Heading>
          <Primitive.Trigger
            // It keeps the focus, so that the reason can be read.
            aria-disabled={disabled || undefined}
            onClick={(event) => {
              if (disabled) event.preventDefault();
            }}
            className={cn(
              "group/accordion flex min-h-control-xl w-full items-center gap-3 py-3 text-left text-md font-medium focus-visible:focus-inside",
              flush ? "px-0" : "px-4",
              disabled
                ? "cursor-not-allowed text-disabled"
                : "cursor-pointer text-strong hover:bg-state-hover",
            )}
          >
            <span className="min-w-0 flex-1">{title}</span>
            {summary === undefined ? null : (
              <>
                {" "}
                <span className="max-w-3/5 text-sm font-regular text-muted">
                  {summary}
                </span>
              </>
            )}
            <Icon
              icon={ChevronDown}
              className="shrink-0 text-muted transition-transform duration-base group-data-[state=open]/accordion:rotate-180 motion-reduce:transition-none"
            />
          </Primitive.Trigger>
        </Heading>
      </Primitive.Header>
      <Primitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-close data-[state=open]:animate-accordion-open motion-reduce:animate-none">
        <div className={cn("pb-4 [&_p]:max-w-body", flush ? "px-0" : "px-4")}>
          {children}
        </div>
      </Primitive.Content>
    </Primitive.Item>
  );
}
