import preview from "../../.storybook/preview";
import { Changes } from "./colour";

const meta = preview.meta({
  title: "Foundations/Differences from the design system",
});

export const AllChanges = meta.story({ render: () => <Changes /> });
