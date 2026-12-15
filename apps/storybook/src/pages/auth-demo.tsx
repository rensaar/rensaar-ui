import type { ReactNode } from "react";
import { Cable, CircleX, FileDown, PenTool } from "lucide-react";
import { AuthPanel, AuthShell, Icon, Logo } from "@rensaar/ui";
import { clerkAppearance } from "@rensaar/ui/clerk";

/** The classes that Clerk puts on its own elements in an app. */
const look = {
  ...clerkAppearance.elements,
  ...clerkAppearance.signIn.elements,
};

/** The shell, with Clerk's form drawn by hand: Storybook has no Clerk. */
export function AuthDemo({
  title,
  lede,
  footer,
  children,
}: {
  title: string;
  lede: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AuthShell
      logo={
        <Logo name="SolarLayout" size="lg" asChild>
          <a href="#home" />
        </Logo>
      }
      help={
        <a href="#help" className="text-inherit">
          Help
        </a>
      }
      legal="© 2026 Rensaar Private Limited"
      links={
        <>
          <a href="#privacy">Privacy</a> · <a href="#terms">Terms</a>
        </>
      }
      panel={
        <AuthPanel
          product="SolarLayout"
          statement="From a site boundary to a bankable layout, strings and bill of quantities in minutes."
          points={[
            {
              icon: PenTool,
              title: "Layout in about a minute",
              text: "Tables, roads and setbacks fill the boundary you upload.",
            },
            {
              icon: Cable,
              title: "Strings, cables and quantities",
              text: "Sized and counted for you, ready for the bill of quantities.",
            },
            {
              icon: FileDown,
              title: "Exports your team already uses",
              text: "DXF, PDF and KMZ, straight into CAD and review.",
            },
          ]}
          byline="SolarLayout · by Rensaar"
        />
      }
    >
      <div className={`flex flex-col ${look.card}`}>
        <div className={`flex flex-col ${look.header}`}>
          <h1 className={look.headerTitle}>{title}</h1>
          <p className={look.headerSubtitle}>{lede}</p>
        </div>
        <div className={`flex flex-col ${look.main}`}>{children}</div>
      </div>
      {footer ? <div className={look.footer}>{footer}</div> : null}
    </AuthShell>
  );
}

export function Providers() {
  return (
    <>
      <button type="button" className={look.socialButtonsBlockButton}>
        {/* Stands in for Google's own mark, which Clerk brings. */}
        <span
          aria-hidden="true"
          className={`grid place-items-center rounded-xs bg-muted text-2xs font-semibold text-muted ${look.socialButtonsProviderIcon}`}
        >
          G
        </span>
        <span className={look.socialButtonsBlockButtonText}>
          Continue with Google
        </span>
      </button>
      <div className={`flex items-center ${look.dividerRow}`}>
        <span className={`flex-1 ${look.dividerLine}`} />
        <span className={look.dividerText}>or</span>
        <span className={`flex-1 ${look.dividerLine}`} />
      </div>
    </>
  );
}

export function AuthField({
  id,
  label,
  error,
  ...props
}: {
  id: string;
  label: string;
  error?: string;
  type?: string;
  autoComplete: string;
  defaultValue?: string;
}) {
  return (
    <div className={`flex min-w-0 flex-1 flex-col ${look.formField}`}>
      <label htmlFor={id} className={look.formFieldLabel}>
        {label}
      </label>
      <input
        id={id}
        className={look.formFieldInput}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className={`flex ${look.formFieldErrorText}`}>
          <Icon icon={CircleX} size="sm" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function AuthForm({ children }: { children: ReactNode }) {
  return (
    <form
      className={`flex flex-col ${look.form}`}
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      {children}
      <button type="submit" className={look.formButtonPrimary}>
        Continue
      </button>
    </form>
  );
}

export function AuthSwitch({ text, link }: { text: string; link: string }) {
  return (
    <p className={`flex justify-center ${look.footerAction}`}>
      <span className={look.footerActionText}>{text}</span>
      <a href="#other" className={look.footerActionLink}>
        {link}
      </a>
    </p>
  );
}

/** Clerk's six boxes, drawn over one hidden input. */
export function CodeBoxes({
  code,
  invalid,
}: {
  code: string;
  invalid?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Sign-in code"
      className={`flex items-center ${look.otpCodeFieldInputs}`}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          aria-invalid={invalid ? true : undefined}
          data-focus-within={i === code.length ? true : undefined}
          className={`items-center justify-center ${look.otpCodeFieldInput}`}
        >
          {code[i]}
        </div>
      ))}
    </div>
  );
}

export const resendClasses = look.formResendCodeLink;
export const codeErrorClasses = look.otpCodeFieldErrorText;
