import preview from "../../.storybook/preview";
import { Lockup, MarkFiles } from "./brand";

const sunMark = preview.meta({ title: "Foundations/Sun mark" });
export const LockupStory = sunMark.story({
  name: "Lockup",
  render: () => <Lockup />,
});
export const Files = sunMark.story({ render: () => <MarkFiles /> });
