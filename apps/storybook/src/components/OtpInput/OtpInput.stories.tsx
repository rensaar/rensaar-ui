import { useState } from "react";
import { OtpInput, OtpResend } from "@rensaar/ui";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, settled, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const wrong = "That code doesn’t match. Check the latest email and try again.";

const meta = preview.meta({
  title: "Components/Forms/OTP input",
  component: OtpInput,
  subcomponents: { OtpResend },
  args: { onComplete: fn() },
});

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="grid gap-10 text-md text-strong">
      <div className="grid gap-3">
        <p>
          Enter the 6-digit code we sent to <strong>kavya@example.com</strong>
        </p>
        <OtpInput aria-label="Code from the email" value="482" />
        <OtpResend seconds={42} onResend={fn()} />
      </div>
      <div className="grid gap-3">
        <span className="text-field-label">Wrong code</span>
        <OtpInput aria-label="Wrong code" value="482916" error={wrong} />
      </div>
      <div className="grid gap-3">
        <span className="text-field-label">Verifying</span>
        <OtpInput aria-label="Verifying" value="482915" checking />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const [box] = canvas.getAllByRole("textbox", { name: "Digit 4 of 6" });
    if (!box) throw new Error("no box");
    box.focus();
    const s = getComputedStyle(box);
    await expect(px(s.width)).toBe(token("otp-cell-width"));
    await expect(px(s.height)).toBe(token("otp-cell-height"));
  },
});

/** Typing moves on; the sixth digit sends the code. */
export const Typing = meta.story({
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("textbox", { name: "Digit 1 of 6" }),
    );
    await userEvent.keyboard("48291");
    await expect(
      canvas.getByRole("textbox", { name: "Digit 6 of 6" }),
    ).toHaveFocus();
    await userEvent.keyboard("5");
    await expect(args.onComplete).toHaveBeenCalledWith("482915");
  },
});

/** A paste fills every box, whichever one it lands in. */
export const Pasting = meta.story({
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("textbox", { name: "Digit 2 of 6" }),
    );
    await userEvent.paste("482 915");
    await expect(args.onComplete).toHaveBeenCalledWith("482915");
  },
});

/** A wrong code clears the boxes and starts again at the first. */
export const WrongCode = meta.story({
  render: function Demo() {
    const [error, setError] = useState<string>();
    const [checking, setChecking] = useState(false);
    return (
      <OtpInput
        error={error}
        checking={checking}
        onComplete={() => {
          setChecking(true);
          setTimeout(() => {
            setChecking(false);
            setError(wrong);
          }, 300);
        }}
      />
    );
  },
  play: async ({ canvas }) => {
    const first = canvas.getByRole("textbox", { name: "Digit 1 of 6" });
    await userEvent.click(first);
    await userEvent.keyboard("482916");
    await expect(await canvas.findByRole("alert")).toHaveTextContent(wrong);
    await waitFor(async () => {
      await expect(first).toHaveValue("");
    });
    await expect(first).toHaveFocus();
    await settled();
    await expect(
      getComputedStyle(canvas.getByRole("textbox", { name: "Digit 3 of 6" }))
        .borderTopColor,
    ).toBe(rgb("color-danger"));
    // The same message again starts again, too.
    await userEvent.keyboard("482917");
    await waitFor(async () => {
      await expect(first).toHaveValue("");
    });
    await expect(first).toHaveFocus();
  },
});

export const Resend = meta.story({
  render: () => <OtpResend seconds={0} onResend={fn()} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Send a new code" }),
    ).toBeVisible();
  },
});

export const Disabled = meta.story({ args: { disabled: true, value: "48" } });
export const Dark = meta.story({
  tags: ["!test"],
  globals: { theme: "dark" },
  args: { value: "482" },
});
export const Mobile = meta.story({ globals: atMobile, args: { value: "482" } });
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  args: { value: "482" },
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  args: { value: "482" },
});
