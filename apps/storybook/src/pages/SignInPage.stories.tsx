import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import {
  AuthDemo,
  AuthField,
  AuthForm,
  AuthSwitch,
  Providers,
} from "./auth-demo";

function SignInPage() {
  return (
    <AuthDemo
      title="Sign in to SolarLayout"
      lede="Welcome back. We'll email you a sign-in code."
      footer={
        <AuthSwitch text="New to SolarLayout?" link="Create an account" />
      }
    >
      <Providers />
      <AuthForm>
        <AuthField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          defaultValue="asha.rao@example.com"
        />
      </AuthForm>
    </AuthDemo>
  );
}

const meta = preview.meta({
  title: "Pages/SignInPage",
  component: SignInPage,
  parameters: { bleed: true },
});

/** In an app, Clerk draws the form and `clerkAppearance` gives it these same classes. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Sign in to SolarLayout",
    );
  },
});
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("complementary")).toBeNull();
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const panel = canvas.getByRole("complementary", {
      name: "About SolarLayout",
    });
    await expect(panel.getBoundingClientRect().width).toBe(
      canvas.getByRole("main").getBoundingClientRect().width,
    );
  },
});
