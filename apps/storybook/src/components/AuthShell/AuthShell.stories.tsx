import { AuthPanel, AuthShell, Logo } from "@rensaar/ui";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../viewports";
import { AuthDemo, AuthField, AuthForm } from "../../pages/auth-demo";

const meta = preview.meta({
  title: "Components/Layout/Auth shell",
  component: AuthShell,
  subcomponents: { AuthPanel },
  args: { logo: <Logo name="SolarLayout" size="lg" />, children: null },
  parameters: { bleed: true },
  render: () => (
    <AuthDemo
      title="Sign in to SolarLayout"
      lede="Welcome back. We'll email you a sign-in code."
    >
      <AuthForm>
        <AuthField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
        />
      </AuthForm>
    </AuthDemo>
  ),
});

/** The shell of the three approved auth cards. The whole pages are under Pages. */
export const Card = meta.story({});

/** For a step that needs no introduction to the product. */
export const WithoutAPanel = meta.story({
  args: {
    children: (
      <AuthForm>
        <AuthField
          id="workspace"
          label="Workspace name"
          autoComplete="organization"
        />
      </AuthForm>
    ),
  },
  render: (args) => <AuthShell {...args} />,
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
