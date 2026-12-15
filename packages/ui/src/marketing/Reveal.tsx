"use client";

import { type ComponentPropsWithRef, useEffect, useRef, useState } from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn.ts";

export interface RevealProps extends ComponentPropsWithRef<"div"> {
  /** Its place in a row that arrives one after another, from 0. */
  index?: number;
  /** Animates its one child itself, such as a card in a grid, instead of a `div` around it. */
  asChild?: boolean;
}

/**
 * Fades its content up the first time it scrolls into view. What is already
 * on screen, and a page without JavaScript, shows at once. Use it for
 * marketing sections only.
 */
export function Reveal({
  index = 0,
  asChild = false,
  className,
  style,
  ref,
  ...props
}: RevealProps) {
  const own = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"shown" | "waiting" | "arriving">("shown");
  useEffect(() => {
    const element = own.current;
    if (!element || !("IntersectionObserver" in window)) return;
    // The first report comes at once and says where it starts.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) {
        setState("waiting");
        return;
      }
      setState((now) => (now === "waiting" ? "arriving" : now));
      observer.disconnect();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      ref={(node) => {
        own.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      data-state={state}
      style={{ "--i": index, ...style } as typeof style}
      className={cn(
        state === "waiting" && "opacity-0 print:opacity-100",
        state === "arriving" && "animate-reveal motion-reduce:animate-fade",
        className,
      )}
      {...props}
    />
  );
}
