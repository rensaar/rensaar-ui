import preview from "../../.storybook/preview";
import { States } from "./brand";

const meta = preview.meta({ title: "Foundations/Interaction states" });

export const Samples = meta.story({ render: () => <States /> });
