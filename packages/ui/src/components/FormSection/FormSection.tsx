import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { Card, CardBody, CardFooter } from "../Card/Card.tsx";
import { Heading, type HeadingLevel } from "../Heading/Heading.tsx";
import { Text } from "../Text/Text.tsx";
import { type FormSectionSave, SaveFooter } from "./SaveFooter.tsx";

export interface FormSectionProps extends Omit<
  ComponentPropsWithRef<"section">,
  "title"
> {
  /** Names the group in a word or two: "Site". */
  title: ReactNode;
  /** One line on what the group affects, not how to fill it in. */
  description?: ReactNode;
  /** The heading's level in the page outline. Default 2. */
  level?: HeadingLevel;
  /** Put the fields in a card, as on a settings page. */
  card?: boolean;
  /** The card's own actions, always there: "View invoices". Only with `card`. */
  footer?: ReactNode;
  /**
   * For a page of several cards that each save on their own: a footer with
   * Discard and Save, there only while this one has unsaved changes. Use it
   * in place of `footer`. Leave it out when the page has one `StickySaveBar`.
   * Only with `card`.
   */
  save?: FormSectionSave;
  /** The fields, and `FormRow`s of two. */
  children: ReactNode;
}

/**
 * A group of fields with a heading and a line about it. From 1024px the
 * heading sits beside the fields; below that, above them. Put sections one
 * after another in a `form` or a `div`: a line separates them.
 */
export function FormSection({
  title,
  description,
  level = 2,
  card = false,
  footer,
  save,
  className,
  children,
  ...props
}: FormSectionProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-4 border-t border-default py-8 first:border-t-0 first:pt-0 desktop:flex-row desktop:gap-8",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-1 desktop:w-settings-aside-width desktop:shrink-0">
        <Heading level={level} size={4}>
          {title}
        </Heading>
        {description ? (
          <Text variant="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </div>
      {card ? (
        <Card className="min-w-0 flex-1 desktop:self-start">
          <CardBody className="flex flex-col gap-5">{children}</CardBody>
          {footer ? <CardFooter>{footer}</CardFooter> : null}
          {save ? <SaveFooter {...save} /> : null}
        </Card>
      ) : (
        <div className="flex w-prose max-w-full min-w-0 flex-col gap-5 font-sans text-md text-default">
          {children}
        </div>
      )}
    </section>
  );
}
