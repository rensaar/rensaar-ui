import preview from "../../.storybook/preview";
import { SizeScale, TargetSizes } from "./layout";

const meta = preview.meta({ title: "Foundations/Sizes" });

export const ControlSizes = meta.story({
  render: () => <SizeScale of="control" />,
});
export const IconSizes = meta.story({ render: () => <SizeScale of="icon" /> });
export const AvatarSizes = meta.story({
  render: () => <SizeScale of="avatar" />,
});
export const Targets = meta.story({ render: () => <TargetSizes /> });
