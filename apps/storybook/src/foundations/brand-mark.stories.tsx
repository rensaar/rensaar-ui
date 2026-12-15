import preview from "../../.storybook/preview";
import { Lockup, MarkFiles } from "./brand";

const meta = preview.meta({ title: "Foundations/Brand mark" });

export const LogoLockup = meta.story({ render: () => <Lockup /> });
export const Files = meta.story({ render: () => <MarkFiles /> });
