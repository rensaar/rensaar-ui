import {
  CircleCheck,
  CircleX,
  Info,
  type LucideIcon,
  TriangleAlert,
} from "lucide-react";

/** The four statuses. Information takes the brand tint: there is no info hue. */
export type StatusTone = "info" | "success" | "warning" | "danger";

/** Per status: its icon, the icon's colour, and the tint and edge of an alert. */
export const statusStyles: Record<
  StatusTone,
  { icon: LucideIcon; ink: string; surface: string }
> = {
  info: {
    icon: Info,
    ink: "text-brand-text",
    surface: "border-brand-border bg-brand-subtle",
  },
  success: {
    icon: CircleCheck,
    ink: "text-success",
    surface: "border-success-border bg-success-subtle",
  },
  warning: {
    icon: TriangleAlert,
    ink: "text-warning",
    surface: "border-warning-border bg-warning-subtle",
  },
  danger: {
    icon: CircleX,
    ink: "text-danger",
    surface: "border-danger-border bg-danger-subtle",
  },
};
