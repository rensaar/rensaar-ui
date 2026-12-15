import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import {
  AuthDemo,
  AuthField,
  AuthForm,
  AuthSwitch,
  Providers,
} from "./auth-demo";

function SignUpPage() {
  return (
    <AuthDemo
      title="Create your SolarLayout account"
      lede="Lay out your first site in minutes. We'll email you a code to confirm your address."
      footer={<AuthSwitch text="Already have an account?" link="Sign in" />}
    >
      <Providers />
      <AuthForm>
        <div className="flex gap-3">
          <AuthField
            id="first"
            label="First name"
            autoComplete="given-name"
            defaultValue="Asha"
          />
          <AuthField
            id="last"
            label="Last name"
            autoComplete="family-name"
            defaultValue="Rao"
          />
        </div>
        <AuthField
          id="email"
          label="Work email"
          type="email"
          autoComplete="email"
          defaultValue="asha.rao@example"
          error="Enter a full email address, like asha.rao@example.com."
        />
      </AuthForm>
    </AuthDemo>
  );
}

const meta = preview.meta({
  title: "Pages/SignUpPage",
  component: SignUpPage,
  parameters: { bleed: true },
});

export const Card = meta.story({});
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
