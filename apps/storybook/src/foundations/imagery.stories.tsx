import preview from "../../.storybook/preview";
import { DuotonePhoto } from "./brand";

const meta = preview.meta({ title: "Foundations/Imagery" });

export const Duotone = meta.story({ render: () => <DuotonePhoto /> });
