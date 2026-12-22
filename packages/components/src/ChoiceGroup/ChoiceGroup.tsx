'use client';

import React from 'react';
import { IconInformation, IconWarningCircleFilled } from '@ckwag/elements-icons';
import '../InputField/InputField.css';
import './ChoiceGroup.css';

/** State a group passes down to its Checkbox or Radio children. */
export interface ChoiceGroupState {
  /** The whole group is disabled. */
  disabled: boolean;
  /** The group has an error; children get `aria-invalid` and the error look. */
  invalid: boolean;
}

export const ChoiceGroupContext = React.createContext<ChoiceGroupState | null>(null);

export interface ChoiceGroupBaseProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'role' | 'aria-labelledby' | 'defaultValue'
> {
  /** Group label, usually the question ("Wie wohnen Sie?"). */
  label: React.ReactNode;
  /** Help text below the label. */
  description?: React.ReactNode;
  /** Error text below the options. A non-empty string triggers the error state. */
  errorText?: string;
  /** Shows "(optional)" next to the label. */
  optional?: boolean;
  /** Shows an info button next to the label. */
  showInfo?: boolean;
  /** Info button click handler. */
  onInfoClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Accessible name of the info button. */
  infoLabel?: string;
  /** Disables every option in the group. */
  disabled?: boolean;
  /** Id of the group element. Auto-generated when omitted. */
  id?: string;
  /** Additional CSS class names on the root element. */
  className?: string;
}

interface ChoiceGroupProps extends ChoiceGroupBaseProps {
  /** ARIA role of the group element. */
  role: 'group' | 'radiogroup';
  /** One option must be chosen (radio groups only, sets `aria-required`). */
  required?: boolean;
  /** The Checkbox or Radio options. */
  children: React.ReactNode;
}

/**
 * Shared layout of Checkbox Group and Radio Group: label row, description, options and
 * error text, with the Input Field label, help and error styles. Not exported.
 */
export const ChoiceGroup = React.forwardRef<HTMLDivElement, ChoiceGroupProps>(function ChoiceGroup(
  {
    role,
    label,
    description,
    errorText,
    optional = false,
    showInfo = false,
    onInfoClick,
    infoLabel = 'Weitere Informationen',
    disabled = false,
    required,
    id,
    className,
    children,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  },
  ref,
) {
  const reactId = React.useId();
  const groupId = id ?? `ckw-choice-group-${reactId}`;
  const labelId = `${groupId}-label`;
  const hasError = Boolean(errorText);
  const descriptionId = description ? `${groupId}-description` : undefined;
  const errorId = hasError ? `${groupId}-error` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, errorId].filter(Boolean).join(' ') || undefined;
  const state = React.useMemo<ChoiceGroupState>(
    () => ({ disabled, invalid: hasError }),
    [disabled, hasError],
  );
  const rootClasses = [
    'ckw-input-field',
    'ckw-choice-group',
    hasError && 'ckw-input-field--error',
    disabled && 'ckw-input-field--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      {...rest}
      ref={ref}
      id={groupId}
      role={role}
      className={rootClasses}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      // ARIA 1.2 supports aria-invalid on radiogroup, not on group. A checkbox group
      // reports the error through each checkbox (aria-invalid) and aria-describedby.
      aria-invalid={role === 'radiogroup' ? (hasError ? true : ariaInvalid) : undefined}
      aria-required={role === 'radiogroup' && required ? true : undefined}
      aria-disabled={disabled || undefined}
    >
      <div className="ckw-input-field__label-row">
        <span className="ckw-input-field__label" id={labelId}>
          {label}
        </span>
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

      {description && (
        <div className="ckw-input-field__description" id={descriptionId}>
          {description}
        </div>
      )}

      <div className="ckw-choice-group__options">
        <ChoiceGroupContext.Provider value={state}>{children}</ChoiceGroupContext.Provider>
      </div>

      {hasError && (
        <div className="ckw-input-field__error" id={errorId}>
          <span className="ckw-input-field__error-icon">
            <IconWarningCircleFilled size={16} />
          </span>
          <span className="ckw-input-field__error-text">{errorText}</span>
        </div>
      )}
    </div>
  );
});
