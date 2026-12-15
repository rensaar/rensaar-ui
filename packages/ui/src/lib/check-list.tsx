import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "./cn.ts";
import { Icon } from "../components/Icon/Icon.tsx";

/** What a plan includes, each with a tick. */
export function CheckList({
  items,
  className,
}: {
  items: readonly ReactNode[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2">
          <Icon icon={Check} className="mt-0.5 shrink-0 text-brand-text" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
