import {
  CircleAlert,
  CircleCheck,
  Info,
  type LucideIcon,
  TriangleAlert,
} from "lucide-react";

/** The four statuses. Information is the steel accent: there is no info hue. */
export type StatusTone = "info" | "success" | "warning" | "error";

/**
 * Per status: its Lucide icon (from the Alert and Toast cards), the colour of
 * that icon and of a title, and the tint and edge of an alert.
 */
export const statusStyles: Record<
  StatusTone,
  { icon: LucideIcon; ink: string; surface: string }
> = {
  info: {
    icon: Info,
    ink: "text-accent",
    surface: "border-accent bg-accent-100",
  },
  success: {
    icon: CircleCheck,
    ink: "text-success",
    surface: "border-success bg-success-100",
  },
  warning: {
    icon: TriangleAlert,
    ink: "text-warning",
    surface: "border-warning bg-warning-100",
  },
  error: {
    icon: CircleAlert,
    ink: "text-error",
    surface: "border-error bg-error-100",
  },
};
