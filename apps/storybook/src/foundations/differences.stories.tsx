import preview from "../../.storybook/preview";
import { Changes } from "./colour";

const meta = preview.meta({ title: "Foundations/Differences from v3.2" });

export const AllChanges = meta.story({ render: () => <Changes /> });
