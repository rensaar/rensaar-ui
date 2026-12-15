import preview from "../../.storybook/preview";
import { Controls, Levels, ShadowTokens } from "./depth";

const meta = preview.meta({ title: "Foundations/Depth" });

export const ElevationLevels = meta.story({ render: () => <Levels /> });
export const PhysicalControls = meta.story({ render: () => <Controls /> });
export const AllShadows = meta.story({ render: () => <ShadowTokens /> });
