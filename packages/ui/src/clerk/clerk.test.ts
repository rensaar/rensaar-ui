import { describe, expect, it } from "vitest";
import { clerkAppearance } from "./index.ts";

describe("clerkAppearance", () => {
  it("has these keys of Clerk's, and no others", () => {
    expect({
      top: Object.keys(clerkAppearance),
      options: Object.keys(clerkAppearance.options),
      variables: Object.keys(clerkAppearance.variables),
      elements: Object.keys(clerkAppearance.elements),
      page: Object.keys(clerkAppearance.signIn.elements),
    }).toMatchInlineSnapshot(`
      {
        "elements": [
          "formButtonPrimary",
          "buttonArrowIcon",
          "socialButtonsRoot",
          "socialButtons",
          "socialButtonsBlockButton",
          "socialButtonsBlockButtonText",
          "socialButtonsProviderIcon",
          "dividerRow",
          "dividerLine",
          "dividerText",
          "form",
          "formField",
          "formFieldLabel",
          "formFieldInput",
          "formFieldErrorText",
          "formFieldSuccessText",
          "formFieldHintText",
          "otpCodeField",
          "otpCodeFieldInputs",
          "otpCodeFieldInput",
          "otpCodeFieldErrorText",
          "formResendCodeLink",
          "identityPreview",
          "identityPreviewText",
          "identityPreviewEditButton",
          "footerAction",
          "footerActionText",
          "footerActionLink",
          "badge",
          "button",
          "formButtonReset",
          "profileSectionPrimaryButton",
          "menuButton",
          "avatarImageActionsUpload",
          "navbarButton",
          "navbarButtonIcon",
        ],
        "options": [
          "socialButtonsVariant",
          "socialButtonsPlacement",
        ],
        "page": [
          "rootBox",
          "cardBox",
          "card",
          "header",
          "logoBox",
          "headerTitle",
          "headerSubtitle",
          "main",
          "footer",
        ],
        "top": [
          "cssLayerName",
          "options",
          "variables",
          "elements",
          "signIn",
          "signUp",
          "taskChooseOrganization",
        ],
        "variables": [
          "colorPrimary",
          "colorPrimaryForeground",
          "colorBackground",
          "colorForeground",
          "colorMutedForeground",
          "colorMuted",
          "colorNeutral",
          "colorBorder",
          "colorInput",
          "colorInputForeground",
          "colorRing",
          "colorDanger",
          "colorSuccess",
          "colorWarning",
          "colorModalBackdrop",
          "borderRadius",
          "fontSize",
          "spacing",
          "fontFamily",
          "fontFamilyButtons",
          "fontFamilyMono",
        ],
      }
    `);
  });

  it("takes every variable from a token", () => {
    for (const value of Object.values(clerkAppearance.variables))
      expect(value).toMatch(/^var\(--rw-[a-z0-9-]+\)$/);
  });

  it("takes off the card only on the sign-in pages", () => {
    expect(clerkAppearance.elements).not.toHaveProperty("card");
    expect(clerkAppearance.signIn.elements.card).toContain("bg-transparent");
    expect(clerkAppearance.signUp).toBe(clerkAppearance.signIn);
  });
});
