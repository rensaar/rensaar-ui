import preview from "../../.storybook/preview";
import { GlassDemo } from "./depth";

const meta = preview.meta({ title: "Foundations/Glass" });

export const Surfaces = meta.story({ render: () => <GlassDemo /> });
