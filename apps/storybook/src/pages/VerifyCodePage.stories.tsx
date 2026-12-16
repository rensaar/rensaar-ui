import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import {
  AuthDemo,
  CodeBoxes,
  codeErrorClasses,
  resendClasses,
} from "./auth-demo";

function VerifyCodePage({ wrong = false }: { wrong?: boolean }) {
  return (
    <AuthDemo
      title="Check your email"
      lede={
        <>
          We sent a 6-digit code to{" "}
          <b className="font-semibold text-strong">asha.rao@example.com</b>.
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <CodeBoxes code={wrong ? "" : "391"} invalid={wrong} />
        {wrong ? (
          <p role="alert" className={codeErrorClasses}>
            That code isn&apos;t right. Check the latest email and try again.
          </p>
        ) : null}
      </div>
      <p className="text-sm text-muted">
        You can send a new code in 0:38 ·{" "}
        <a href="#email" className={resendClasses}>
          Use a different email
        </a>
      </p>
    </AuthDemo>
  );
}

const meta = preview.meta({
  title: "Pages/VerifyCodePage",
  component: VerifyCodePage,
  parameters: { bleed: true },
});

export const Card = meta.story({});
export const WrongCode = meta.story({ args: { wrong: true } });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
