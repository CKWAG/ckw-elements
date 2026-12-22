import React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { IconChevronDown } from '@ckwag/elements-icons';
import './Accordion.css';

export type AccordionHeadingLevel = 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

interface AccordionBaseProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'defaultValue' | 'onChange' | 'dir'
> {
  /** AccordionItem elements. */
  children: React.ReactNode;
}

export interface AccordionSingleProps extends AccordionBaseProps {
  /** One item open at a time (default): opening an item closes the other one. */
  type?: 'single';
  /** Open item (controlled). An empty string means all items are closed. */
  value?: string;
  /** Item that is open at first (uncontrolled). */
  defaultValue?: string;
  /** Called with the value of the open item, or an empty string. */
  onValueChange?: (value: string) => void;
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  /** Any number of items can be open. */
  type: 'multiple';
  /** Open items (controlled). */
  value?: string[];
  /** Items that are open at first (uncontrolled). */
  defaultValue?: string[];
  /** Called with the values of all open items. */
  onValueChange?: (value: string[]) => void;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

/**
 * Accordion is a stack of collapsible sections. By default one item is open at a
 * time; `type="multiple"` lets several stay open. Built on the Radix accordion
 * (WAI-ARIA pattern: Enter and Space toggle, arrow keys move between headers).
 */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { className, ...props },
  ref,
) {
  const classes = ['ckw-accordion', className ?? ''].filter(Boolean).join(' ');

  if (props.type === 'multiple') {
    return <AccordionPrimitive.Root {...props} ref={ref} className={classes} />;
  }
  return (
    <AccordionPrimitive.Root {...props} type="single" collapsible ref={ref} className={classes} />
  );
});

export interface AccordionItemProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'title'> {
  /** Unique id of the item, used by `value` and `defaultValue` of the Accordion. */
  value: string;
  /** Header text. Matches Figma `Title`. */
  title: React.ReactNode;
  /** Current value shown next to the title, for example "Wohnung". Matches Figma `Summary`. */
  summary?: React.ReactNode;
  /** Optional decorative icon before the title. Matches Figma `Show Icon` + `Icon`. */
  icon?: React.ReactNode;
  /** Heading element around the header button. Pick the level that fits the page. */
  headingLevel?: AccordionHeadingLevel;
  /** Prevents opening and closing. */
  disabled?: boolean;
  /**
   * Content shown when the item is open. It is unmounted while closed, so keep form
   * values in state.
   */
  children: React.ReactNode;
}

/**
 * One collapsible section of an Accordion: a header button with icon, title and
 * summary, and the content below it.
 */
export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  function AccordionItem(
    { title, summary, icon, headingLevel: Heading = 'h3', className, children, ...props },
    ref,
  ) {
    return (
      <AccordionPrimitive.Item
        {...props}
        ref={ref}
        className={['ckw-accordion__item', className ?? ''].filter(Boolean).join(' ')}
      >
        <AccordionPrimitive.Header asChild>
          <Heading className="ckw-accordion__heading">
            <AccordionPrimitive.Trigger className="ckw-accordion__trigger">
              {icon && (
                <span className="ckw-accordion__icon" aria-hidden="true">
                  {icon}
                </span>
              )}
              <span className="ckw-accordion__text">
                <span className="ckw-accordion__title">{title}</span>{' '}
                {summary && <span className="ckw-accordion__summary">{summary}</span>}
              </span>
              <span className="ckw-accordion__chevron" aria-hidden="true">
                <IconChevronDown />
              </span>
            </AccordionPrimitive.Trigger>
          </Heading>
        </AccordionPrimitive.Header>
        <AccordionPrimitive.Content className="ckw-accordion__content">
          <div className="ckw-accordion__body">{children}</div>
        </AccordionPrimitive.Content>
      </AccordionPrimitive.Item>
    );
  },
);
