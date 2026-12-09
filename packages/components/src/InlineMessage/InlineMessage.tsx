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

export interface InlineMessageProps {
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
   * Shows a close button at the top right. Clicking it hides the message and calls `onDismiss`.
   * To keep the message mounted, render it conditionally from your own state instead.
   */
  dismissible?: boolean;
  /** Called after the user dismissed the message with the close button. */
  onDismiss?: () => void;
  /** Accessible name of the close button. */
  dismissLabel?: string;
  /** Semantic status variant. `promo` highlights offers and news (violet). */
  status?: InlineMessageStatus;
  /** Optional custom icon. If omitted, a status icon is rendered. */
  icon?: React.ReactNode;
  /** Whether the icon area is shown. */
  showIcon?: boolean;
  /** Responsive behavior. Auto follows viewport width; Desktop/Mobile force a documented variant. */
  breakpoint?: InlineMessageBreakpoint;
  /** ARIA landmark role for the inline message. */
  role?: React.AriaRole;
  /** Additional CSS class names on the root element. */
  className?: string;
}

interface InlineMessageDefaultIconProps {
  status: InlineMessageStatus;
}

function InlineMessageDefaultIcon({ status }: InlineMessageDefaultIconProps) {
  if (status === 'success') {
    return <IconCheckCircleFilled />;
  }

  if (status === 'warning') {
    return <IconWarningFilled />;
  }

  if (status === 'promo') {
    return <IconPriceTag />;
  }

  if (status === 'error') {
    return <IconWarningCircleFilled />;
  }

  return <IconInformation />;
}

/**
 * Inline Message provides contextual feedback directly within page content.
 *
 * Use it for non-time-critical status updates, confirmations, limitations,
 * or errors that should remain visible near the related content.
 */
export function InlineMessage({
  title,
  children,
  actions,
  actionsPosition = 'bottom',
  dismissible = false,
  onDismiss,
  dismissLabel = 'Schliessen',
  status = 'info',
  icon,
  showIcon = true,
  breakpoint = 'auto',
  role = 'note',
  className,
}: InlineMessageProps) {
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) {
    return null;
  }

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

  const renderedIcon = icon ?? <InlineMessageDefaultIcon status={status} />;

  return (
    <div className={rootClasses} role={role}>
      <div className="ckw-inline-message__status" aria-hidden="true" />
      <div className="ckw-inline-message__content">
        {showIcon && (
          <span className="ckw-inline-message__icon" aria-hidden="true">
            {renderedIcon}
          </span>
        )}
        <div className="ckw-inline-message__text">
          {title && <div className="ckw-inline-message__title">{title}</div>}
          <div className="ckw-inline-message__body">{children}</div>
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
          onClick={() => {
            setDismissed(true);
            onDismiss?.();
          }}
        >
          <IconClose />
        </button>
      )}
    </div>
  );
}
