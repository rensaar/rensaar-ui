import preview from "../../.storybook/preview";
import { States } from "./brand";

const meta = preview.meta({ title: "Foundations/States" });

export const Samples = meta.story({ render: () => <States /> });
