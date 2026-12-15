import preview from "../../.storybook/preview";
import { ContrastTable, Ramps, Roles } from "./colour";

const meta = preview.meta({ title: "Foundations/Colour" });

export const ColourRoles = meta.story({ render: () => <Roles /> });
export const RawRamps = meta.story({ render: () => <Ramps /> });
export const ContrastPairs = meta.story({ render: () => <ContrastTable /> });
