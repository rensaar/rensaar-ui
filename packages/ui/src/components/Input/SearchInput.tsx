import { Search } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import { Input, type InputProps } from "./Input.tsx";

export interface SearchInputProps extends Omit<
  InputProps,
  "type" | "accepted" | "acceptedLabel"
> {
  /**
   * The keys that move focus here, as a Mac prints them: "⌘K". Shown at the
   * end from tablet width. The app listens for them.
   */
  shortcut?: string;
}

/**
 * A search field with its icon. Give it an `aria-label`: the placeholder is not
 * a label. `className` sizes the whole field.
 */
export function SearchInput({
  shortcut,
  className,
  ...props
}: SearchInputProps) {
  return (
    <div className={cn("relative flex min-w-0 items-center", className)}>
      <Icon
        icon={Search}
        className="pointer-events-none absolute left-2.5 text-muted"
      />
      <Input
        type="search"
        {...props}
        className={cn("pl-input-icon-inset", shortcut && "tablet:pr-16")}
      />
      {shortcut ? (
        <Shortcut
          keys={shortcut}
          aria-hidden
          className="pointer-events-none absolute right-2 hidden tablet:inline-flex"
        />
      ) : null}
    </div>
  );
}
