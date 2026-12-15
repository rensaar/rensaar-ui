import preview from "../../.storybook/preview";
import { IconSet } from "./brand";

const meta = preview.meta({ title: "Foundations/Iconography" });

export const Lucide = meta.story({ render: () => <IconSet /> });
