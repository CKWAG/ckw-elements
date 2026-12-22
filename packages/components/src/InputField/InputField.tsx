'use client';

import React from 'react';
import { IconInformation, IconWarningCircleFilled } from '@ckwag/elements-icons';
import './InputField.css';

export type InputFieldState = 'default' | 'hover' | 'active' | 'error' | 'disabled';

export interface InputFieldProps extends Omit<
  React.ComponentProps<'input'>,
  'className' | 'type' | 'prefix'
> {
  /**
   * Label text above the input. When omitted no label is rendered; give the input an
   * accessible name with `aria-label` or `aria-labelledby` instead.
   */
  label?: string;
  /** Placeholder text shown when empty. No placeholder by default. */
  placeholder?: string;
  /** Whether the field is optional (shows "(optional)" next to label). */
  optional?: boolean;
  /** Help text shown below the input, e.g. where to find a contract number. */
  description?: React.ReactNode;
  /** Error text shown below the input. Pass a non-empty string to trigger the error state. */
  errorText?: string;
  /** Short text before the value inside the field, e.g. a currency such as "CHF". */
  prefix?: string;
  /** Short text after the value inside the field, e.g. a unit such as "kWp". */
  suffix?: string;
  /** Trailing icon inside the input. */
  icon?: React.ReactNode;
  /** Info icon next to the label. */
  showInfo?: boolean;
  /** Info icon click handler. */
  onInfoClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Accessible name of the info button. Default "Weitere Informationen". */
  infoLabel?: string;
  /** HTML input type attribute. */
  type?: React.HTMLInputTypeAttribute;
  /**
   * Id applied to the underlying `<input>` and wired to the `<label htmlFor>`.
   * Auto-generated via `useId` when omitted; provide your own to override.
   */
  id?: string;
  /** Additional CSS class names on the root element. */
  className?: string;
}

/**
 * Input Field component for text-based data entry.
 *
 * Supports Default, Hover, Active, Error, and Disabled states.
 * The component is a native `<input>` with semantic token styling.
 * Hover and Active states are handled via CSS pseudo-classes in real usage;
 * the explicit state prop is primarily for Storybook documentation.
 */
export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  {
    label,
    placeholder,
    disabled = false,
    optional = false,
    description,
    errorText,
    prefix,
    suffix,
    icon,
    showInfo = false,
    onInfoClick,
    infoLabel = 'Weitere Informationen',
    type = 'text',
    id,
    className,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...inputProps
  },
  ref,
) {
  const hasError = Boolean(errorText);
  const reactId = React.useId();
  const inputId = id ?? `ckw-input-${reactId}`;
  const errorId = hasError ? `ckw-input-error-${reactId}` : undefined;
  const prefixId = prefix ? `ckw-input-prefix-${reactId}` : undefined;
  const suffixId = suffix ? `ckw-input-suffix-${reactId}` : undefined;
  const descriptionId = description ? `ckw-input-description-${reactId}` : undefined;
  const describedBy =
    [ariaDescribedBy, prefixId, suffixId, descriptionId, errorId].filter(Boolean).join(' ') ||
    undefined;
  const rootClasses = [
    'ckw-input-field',
    hasError && 'ckw-input-field--error',
    disabled && 'ckw-input-field--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses}>
      {/* Label row */}
      {(label || optional || showInfo) && (
        <div className="ckw-input-field__label-row">
          {label && (
            <label className="ckw-input-field__label" htmlFor={inputId}>
              {label}
            </label>
          )}
          {optional && <span className="ckw-input-field__optional">(optional)</span>}
          {showInfo && (
            <button
              type="button"
              className="ckw-input-field__info-icon"
              onClick={onInfoClick}
              aria-label={infoLabel}
            >
              <IconInformation size={18} />
            </button>
          )}
        </div>
      )}

      {/* Input wrapper — provides hover outline */}
      <div className="ckw-input-field__outer">
        <div className="ckw-input-field__inner">
          {prefix && (
            <span className="ckw-input-field__affix" id={prefixId}>
              {prefix}
            </span>
          )}
          <input
            {...inputProps}
            ref={ref}
            className="ckw-input-field__input"
            id={inputId}
            type={type}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={hasError ? true : ariaInvalid}
            aria-describedby={describedBy}
          />
          {suffix && (
            <span className="ckw-input-field__affix" id={suffixId}>
              {suffix}
            </span>
          )}
          {icon && <span className="ckw-input-field__icon">{icon}</span>}
        </div>
      </div>

      {/* Help text */}
      {description && (
        <div className="ckw-input-field__description" id={descriptionId}>
          {description}
        </div>
      )}

      {/* Error row */}
      {hasError && (
        <div className="ckw-input-field__error" id={errorId}>
          <span className="ckw-input-field__error-icon" aria-hidden="true">
            <IconWarningCircleFilled size={16} />
          </span>
          <span className="ckw-input-field__error-text">{errorText}</span>
        </div>
      )}
    </div>
  );
});
