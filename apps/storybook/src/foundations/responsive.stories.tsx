import preview from "../../.storybook/preview";
import { LayoutSizes, Viewports } from "./layout";

const meta = preview.meta({ title: "Foundations/Responsive" });

export const Breakpoints = meta.story({ render: () => <Viewports /> });
export const Widths = meta.story({ render: () => <LayoutSizes /> });
