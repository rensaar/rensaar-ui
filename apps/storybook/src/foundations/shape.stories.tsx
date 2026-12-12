import preview from "../../.storybook/preview";
import { BlueprintFrame, Elevation, Radius } from "./layout";

const meta = preview.meta({ title: "Foundations/Shape and blueprint" });

export const Blueprint = meta.story({ render: () => <BlueprintFrame /> });
export const Shadows = meta.story({ render: () => <Elevation /> });
export const CodeRadius = meta.story({ render: () => <Radius /> });
