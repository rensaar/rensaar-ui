import preview from "../../.storybook/preview";
import { BlueprintDiagram, Elevation, Radius } from "./layout";

const meta = preview.meta({ title: "Foundations/Shape and blueprint" });

export const Blueprint = meta.story({ render: () => <BlueprintDiagram /> });
export const Shadows = meta.story({ render: () => <Elevation /> });
export const CodeRadius = meta.story({ render: () => <Radius /> });
