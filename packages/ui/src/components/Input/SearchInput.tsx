import { Search } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Kbd } from "../Kbd/Kbd.tsx";
import { Input, type InputProps } from "./Input.tsx";

export interface SearchInputProps extends Omit<InputProps, "type"> {
  /**
   * The key that moves focus here, such as "⌘K", shown at the end from tablet
   * width. The app listens for it.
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
        className={cn("pl-input-icon-inset", shortcut && "tablet:pr-10")}
      />
      {shortcut ? (
        <Kbd
          aria-hidden
          className="pointer-events-none absolute right-2 hidden tablet:inline-flex"
        >
          {shortcut}
        </Kbd>
      ) : null}
    </div>
  );
}
