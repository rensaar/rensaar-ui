import preview from "../../.storybook/preview";
import { SpacingScale } from "./layout";

const meta = preview.meta({ title: "Foundations/Spacing" });

export const Scale = meta.story({ render: () => <SpacingScale /> });
