import React from 'react';
import {
  IconCheckCircleFilled,
  IconClose,
  IconInformation,
  IconPriceTag,
  IconWarningCircleFilled,
  IconWarningFilled,
} from '@ckwag/elements-icons';
import './InlineMessage.css';

export type InlineMessageStatus = 'info' | 'success' | 'warning' | 'error' | 'promo';
export type InlineMessageBreakpoint = 'auto' | 'desktop' | 'mobile';
export type InlineMessageActionsPosition = 'bottom' | 'end';

export interface InlineMessageProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'title'> {
  /** Optional headline shown above the body text. */
  title?: React.ReactNode;
  /** Message body text or content. */
  children: React.ReactNode;
  /**
   * Optional content below the body, aligned with the text column, e.g. a Text Link or small
   * Buttons. Items sit in a row with an `m` gap and wrap when space runs out.
   */
  actions?: React.ReactNode;
  /**
   * Where the actions sit. `bottom` places them below the body in the text column. `end` places
   * them to the right of the text, vertically centered, e.g. for a single Button. On mobile
   * widths `end` falls back to `bottom`, unless `breakpoint="desktop"` forces the desktop layout.
   */
  actionsPosition?: InlineMessageActionsPosition;
  /**
   * Shows a close button at the top right. Clicking it calls `onDismiss` and, when uncontrolled,
   * hides the message. The close button unmounts with the message: move focus to a sensible
   * element in `onDismiss` (e.g. the next heading or the trigger that showed the message).
   */
  dismissible?: boolean;
  /** Called when the user activates the close button (click, Enter or Space). */
  onDismiss?: () => void;
  /** Accessible name of the close button. Defaults to "Schliessen". */
  dismissLabel?: string;
  /**
   * Controlled visibility. When set, the message only hides when you set it to `false`,
   * typically from `onDismiss`. Omit it for uncontrolled usage.
   */
  open?: boolean;
  /** Initial visibility when uncontrolled. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Semantic status variant. `promo` highlights offers and news (violet). */
  status?: InlineMessageStatus;
  /**
   * Visually hidden status prefix read by screen readers before the title or body, so the status
   * never depends on colour or the icon alone. Defaults per status: "Hinweis", "Erfolg",
   * "Warnung", "Fehler", "Angebot". Pass an empty string when the visible text already names the
   * status.
   */
  statusLabel?: string;
  /** Optional custom icon. If omitted, a status icon is rendered. The icon is decorative. */
  icon?: React.ReactNode;
  /** Whether the icon area is shown. */
  showIcon?: boolean;
  /** Responsive behavior. Auto follows viewport width; Desktop/Mobile force a documented variant. */
  breakpoint?: InlineMessageBreakpoint;
  /**
   * ARIA role. `note` (default) for static content present on page load. Use `status` for a
   * message that appears after a user action (announced politely), and `alert` only for urgent
   * errors that appear dynamically (announced immediately). Live regions announce changes only:
   * keep the container mounted and change its content, or insert the message after the page has
   * loaded.
   */
  role?: React.AriaRole;
  /** Additional CSS class names on the root element. */
  className?: string;
}

/** Default icon per status. */
const INLINE_MESSAGE_ICONS: Record<InlineMessageStatus, React.ComponentType> = {
  info: IconInformation,
  success: IconCheckCircleFilled,
  warning: IconWarningFilled,
  error: IconWarningCircleFilled,
  promo: IconPriceTag,
};

/** Default visually hidden status prefix per status. */
const INLINE_MESSAGE_STATUS_LABELS: Record<InlineMessageStatus, string> = {
  info: 'Hinweis',
  success: 'Erfolg',
  warning: 'Warnung',
  error: 'Fehler',
  promo: 'Angebot',
};

/**
 * Inline Message provides contextual feedback directly within page content.
 *
 * Use it for non-time-critical status updates, confirmations, limitations,
 * or errors that should remain visible near the related content.
 * The ref and all native div props are forwarded to the root element.
 */
export const InlineMessage = React.forwardRef<HTMLDivElement, InlineMessageProps>(
  function InlineMessage(
    {
      title,
      children,
      actions,
      actionsPosition = 'bottom',
      dismissible = false,
      onDismiss,
      dismissLabel = 'Schliessen',
      open,
      defaultOpen = true,
      status = 'info',
      statusLabel,
      icon,
      showIcon = true,
      breakpoint = 'auto',
      role = 'note',
      className,
      ...props
    },
    ref,
  ) {
    const isControlled = open !== undefined;
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const isOpen = isControlled ? open : internalOpen;

    if (!isOpen) {
      return null;
    }

    const handleDismiss = () => {
      if (!isControlled) setInternalOpen(false);
      onDismiss?.();
    };

    const rootClasses = [
      'ckw-inline-message',
      `ckw-inline-message--${status.toLowerCase()}`,
      title ? 'ckw-inline-message--has-title' : '',
      showIcon ? 'ckw-inline-message--has-icon' : '',
      dismissible ? 'ckw-inline-message--dismissible' : '',
      actions && actionsPosition === 'end' ? 'ckw-inline-message--actions-end' : '',
      breakpoint !== 'auto' ? `ckw-inline-message--breakpoint-${breakpoint.toLowerCase()}` : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ');

    const DefaultIcon = INLINE_MESSAGE_ICONS[status];
    const renderedIcon = icon ?? <DefaultIcon />;
    const resolvedStatusLabel = statusLabel ?? INLINE_MESSAGE_STATUS_LABELS[status];
    const statusPrefix = resolvedStatusLabel ? (
      <span className="ckw-inline-message__status-label">{`${resolvedStatusLabel}: `}</span>
    ) : null;

    return (
      <div {...props} ref={ref} className={rootClasses} role={role}>
        <div className="ckw-inline-message__status" aria-hidden="true" />
        <div className="ckw-inline-message__content">
          {showIcon && (
            <span className="ckw-inline-message__icon" aria-hidden="true">
              {renderedIcon}
            </span>
          )}
          <div className="ckw-inline-message__text">
            {title && (
              <div className="ckw-inline-message__title">
                {statusPrefix}
                {title}
              </div>
            )}
            <div className="ckw-inline-message__body">
              {!title && statusPrefix}
              {children}
            </div>
            {actions && actionsPosition === 'bottom' && (
              <div className="ckw-inline-message__actions">{actions}</div>
            )}
          </div>
          {actions && actionsPosition === 'end' && (
            <div className="ckw-inline-message__actions">{actions}</div>
          )}
        </div>
        {dismissible && (
          <button
            type="button"
            className="ckw-inline-message__close"
            aria-label={dismissLabel}
            onClick={handleDismiss}
          >
            <IconClose />
          </button>
        )}
      </div>
    );
  },
);
