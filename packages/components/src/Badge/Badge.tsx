import React from 'react';
import {
  IconCheckCircleFilled,
  IconInformation,
  IconWarningCircleFilled,
  IconWarningFilled,
} from '@ckwag/elements-icons';
import './Badge.css';

export type BadgeStatus = 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'brand';
export type BadgeSize = 'medium' | 'small';

export interface BadgeProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  /** Short label, one or two words. The meaning must always be in the text. */
  children: React.ReactNode;
  /** Semantic status. Brand is the only filled variant and is meant for highlights. */
  status?: BadgeStatus;
  /** Badge size. */
  size?: BadgeSize;
  /** Shows the leading icon. Info, Success, Warning and Error have a default status icon. */
  showIcon?: boolean;
  /**
   * Optional custom icon. Required for Neutral and Brand when showIcon is true. Falsy values
   * (`false`, `null`, `0`, `''`) count as no icon.
   */
  icon?: React.ReactNode;
}

/** Default icon per status; Neutral and Brand have none and need a custom `icon`. */
const BADGE_DEFAULT_ICONS: Partial<Record<BadgeStatus, React.ComponentType>> = {
  info: IconInformation,
  success: IconCheckCircleFilled,
  warning: IconWarningFilled,
  error: IconWarningCircleFilled,
};

/**
 * Badge shows a short, non-interactive status or attribute label,
 * for example the status of an invoice or a "Neu" marker.
 *
 * The icon is decorative and hidden from assistive technology,
 * because the label always carries the meaning. The badge itself has no role and is not a
 * live region; announce changes with your own `role="status"` container if needed.
 * The ref and all native span props are forwarded to the root element.
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { children, status = 'neutral', size = 'medium', showIcon = false, icon, className, ...props },
  ref,
) {
  const DefaultIcon = BADGE_DEFAULT_ICONS[status];
  // Any falsy icon (`icon={cond && <Icon />}` with a false cond) counts as absent.
  const customIcon = icon || null;
  const renderedIcon = showIcon ? (customIcon ?? (DefaultIcon ? <DefaultIcon /> : null)) : null;
  const hasIcon = renderedIcon !== null;

  const rootClasses = [
    'ckw-badge',
    `ckw-badge--${status.toLowerCase()}`,
    `ckw-badge--${size.toLowerCase()}`,
    hasIcon ? 'ckw-badge--has-icon' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span {...props} ref={ref} className={rootClasses}>
      {hasIcon && (
        <span className="ckw-badge__icon" aria-hidden="true">
          {renderedIcon}
        </span>
      )}
      <span className="ckw-badge__label">{children}</span>
    </span>
  );
});
