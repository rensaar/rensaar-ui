import { badgeVariants } from "../components/Badge/Badge.tsx";
import { buttonVariants } from "../components/Button/button-variants.ts";
import { labelClasses } from "../components/Field/Label.tsx";
import {
  fieldClasses,
  fieldSizes,
} from "../components/Input/control-classes.ts";
import { cn } from "../lib/cn.ts";

// Plain strings, with nothing from Clerk: the app owns its Clerk packages, and
// its build checks this object against their types.

/** Clerk's card is only a column here: the `AuthShell` is the page around it. */
const page = {
  elements: {
    rootBox: "w-full",
    cardBox:
      "w-full max-w-none overflow-visible rounded-none border-0 bg-transparent shadow-none",
    card: "m-0 w-full gap-5 rounded-none border-0 bg-transparent bg-none p-0 text-start shadow-none",
    header: "gap-2 text-start",
    // The shell has the lockup.
    logoBox: "hidden",
    headerTitle:
      "text-start font-sans text-2xl font-semibold tracking-tight text-strong",
    headerSubtitle: "text-start font-sans text-md text-muted",
    main: "gap-5",
    footer:
      "mt-2 bg-transparent bg-none p-0 *:first-of-type:border-0 *:first-of-type:p-0",
  },
} as const;

const link =
  "touch-area font-sans font-regular text-brand-text underline-offset-link hover:underline";

// Clerk's own layer comes after Tailwind's base, so it drops our focus ring and
// adds a border, a height limit and a fade for anything disabled.
const button =
  "border-0 before:hidden after:hidden focus-visible:focus-outline disabled:opacity-100";
const input = "max-h-none disabled:opacity-100";

/**
 * The look of Clerk's forms and of its account window. Pass it to the app's provider:
 * `<ClerkProvider appearance={clerkAppearance}>`. The app's CSS declares the
 * `clerk` layer before Tailwind's:
 * `@layer theme, base, clerk, components, utilities;`.
 */
export const clerkAppearance = {
  cssLayerName: "clerk",
  options: {
    socialButtonsVariant: "blockButton",
    socialButtonsPlacement: "top",
  },
  variables: {
    colorPrimary: "var(--rw-color-brand)",
    colorPrimaryForeground: "var(--rw-color-text-on-brand)",
    colorBackground: "var(--rw-color-bg)",
    colorForeground: "var(--rw-color-text-strong)",
    colorMutedForeground: "var(--rw-color-text-muted)",
    colorMuted: "var(--rw-color-bg-muted)",
    colorNeutral: "var(--rw-color-text)",
    colorBorder: "var(--rw-color-border-field)",
    colorInput: "var(--rw-color-surface)",
    colorInputForeground: "var(--rw-color-text-strong)",
    colorRing: "var(--rw-color-focus-ring)",
    colorDanger: "var(--rw-color-danger)",
    colorSuccess: "var(--rw-color-success)",
    colorWarning: "var(--rw-color-warning-solid)",
    colorModalBackdrop: "var(--rw-color-scrim)",
    borderRadius: "var(--rw-radius-sm)",
    fontSize: "var(--rw-font-size-md)",
    spacing: "var(--rw-space-4)",
    fontFamily: "var(--rw-font-sans)",
    fontFamilyButtons: "var(--rw-font-sans)",
    fontFamilyMono: "var(--rw-font-mono)",
  },
  elements: {
    formButtonPrimary: cn(
      buttonVariants({ variant: "primary", size: "lg", block: true }),
      button,
    ),
    buttonArrowIcon: "hidden",
    socialButtonsRoot: "gap-2",
    socialButtons: "gap-2",
    socialButtonsBlockButton: cn(
      buttonVariants({ variant: "secondary", size: "lg", block: true }),
      button,
    ),
    socialButtonsBlockButtonText: "font-sans text-lg font-medium text-strong",
    socialButtonsProviderIcon: "size-icon-lg",
    dividerRow: "gap-3",
    dividerLine: "h-px bg-rule",
    dividerText: "m-0 font-sans text-sm text-muted",
    form: "gap-4",
    formField: "gap-field-gap",
    formFieldLabel: labelClasses,
    formFieldInput: cn(fieldClasses, fieldSizes.lg, input),
    formFieldErrorText:
      "m-0 items-center gap-1.5 font-sans text-sm text-danger",
    formFieldSuccessText: "m-0 font-sans text-sm text-success-text",
    formFieldHintText: "font-sans text-sm text-muted",
    otpCodeField: "self-start",
    otpCodeFieldInputs: "justify-start gap-1 tablet:gap-2",
    otpCodeFieldInput: cn(
      fieldClasses,
      input,
      "flex h-otp-cell-height w-otp-cell-width p-0 text-2xl leading-none font-semibold tabular-nums",
      // Clerk's boxes are drawn over one hidden input, so they never have the focus.
      "data-[focus-within=true]:border-focus-ring data-[focus-within=true]:shadow-field-focus",
      "aria-invalid:data-[focus-within=true]:border-danger aria-invalid:data-[focus-within=true]:shadow-field-focus-danger",
    ),
    otpCodeFieldErrorText: "m-0 font-sans text-sm text-danger",
    formResendCodeLink: cn(link, "self-start text-sm"),
    identityPreview: "justify-start gap-2",
    identityPreviewText: "font-sans text-md font-medium text-strong",
    identityPreviewEditButton: "touch-area text-brand-text",
    footerAction: "gap-1",
    footerActionText: "font-sans text-md text-muted",
    footerActionLink: cn(link, "text-md"),
    // The account window. Clerk writes text in `colorPrimary`, which is a fill
    // and too faint for text, and draws its badges from the border colour.
    badge: cn(badgeVariants(), "border-0"),
    // Every button of Clerk's; only its links, and not all of them have a name.
    button: "data-[variant=link]:data-[color=primary]:text-brand-text",
    formButtonReset: "text-brand-text",
    profileSectionPrimaryButton: "text-brand-text",
    // Not the "…" of a row, which is neutral.
    menuButton: "data-[color=primary]:text-brand-text",
    avatarImageActionsUpload: cn(
      buttonVariants({ variant: "secondary", size: "sm" }),
      button,
    ),
    // As the sidebar's links.
    navbarButton:
      "rounded-sm bg-transparent font-medium text-default not-data-active:hover:bg-state-hover not-data-active:hover:text-strong data-active:bg-surface-raised data-active:text-strong data-active:shadow-button-secondary",
    navbarButtonIcon: "text-muted opacity-100 in-data-active:text-brand-text",
  },
  // Only on the pages inside an AuthShell. Clerk's dialogs and menus keep their card.
  signIn: page,
  signUp: page,
  taskChooseOrganization: page,
} as const;

export type ClerkAppearance = typeof clerkAppearance;
