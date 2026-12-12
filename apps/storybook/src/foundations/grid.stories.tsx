import preview from "../../.storybook/preview";
import { GridDemo, Viewports } from "./layout";

const meta = preview.meta({ title: "Foundations/Grid and viewports" });

export const Breakpoints = meta.story({ render: () => <Viewports /> });
export const Columns = meta.story({ render: () => <GridDemo /> });
export const GridMobile = meta.story({
  render: () => <GridDemo />,
  globals: { viewport: { value: "mobile", isRotated: false } },
});
export const GridTablet = meta.story({
  render: () => <GridDemo />,
  globals: { viewport: { value: "tablet", isRotated: false } },
});
export const GridDesktop = meta.story({
  render: () => <GridDemo />,
  globals: { viewport: { value: "desktop", isRotated: false } },
});
