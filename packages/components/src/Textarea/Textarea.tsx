'use client';

import React from 'react';
import { IconInformation, IconWarningCircleFilled } from '@ckwag/elements-icons';
import '../InputField/InputField.css';
import './Textarea.css';

export interface TextareaProps extends Omit<React.ComponentProps<'textarea'>, 'className'> {
  /**
   * Label text above the field. When omitted no label is rendered; give the textarea an
   * accessible name with `aria-label` or `aria-labelledby` instead.
   */
  label?: string;
  /** Whether the field is optional (shows "(optional)" next to label). */
  optional?: boolean;
  /** Help text shown below the field. */
  description?: React.ReactNode;
  /** Error text shown below the field. Pass a non-empty string to trigger the error state. */
  errorText?: string;
  /** Info icon next to the label. */
  showInfo?: boolean;
  /** Info icon click handler. */
  onInfoClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Accessible name of the info button. Default "Weitere Informationen". */
  infoLabel?: string;
  /** Shows the number of typed characters, with `maxLength` also the limit. */
  showCounter?: boolean;
  /** Id applied to the underlying `<textarea>`. Auto-generated when omitted. */
  id?: string;
  /** Additional CSS class names on the root element. */
  className?: string;
}

/**
 * Textarea for longer, multi-line text.
 *
 * Shares label, help text, error and state styling with InputField. The field grows with
 * its content where the browser supports `field-sizing` and can be resized vertically.
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    disabled = false,
    optional = false,
    description,
    errorText,
    showInfo = false,
    onInfoClick,
    infoLabel = 'Weitere Informationen',
    showCounter = false,
    rows = 4,
    maxLength,
    value,
    defaultValue,
    onChange,
    id,
    className,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...textareaProps
  },
  ref,
) {
  const hasError = Boolean(errorText);
  const reactId = React.useId();
  const textareaId = id ?? `ckw-textarea-${reactId}`;
  const errorId = hasError ? `ckw-textarea-error-${reactId}` : undefined;
  const descriptionId = description ? `ckw-textarea-description-${reactId}` : undefined;
  const counterId = showCounter ? `ckw-textarea-counter-${reactId}` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, errorId, counterId].filter(Boolean).join(' ') || undefined;
  const rootClasses = [
    'ckw-input-field',
    'ckw-textarea',
    showCounter && 'ckw-textarea--has-counter',
    hasError && 'ckw-input-field--error',
    disabled && 'ckw-input-field--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const innerRef = React.useRef<HTMLTextAreaElement>(null);
  React.useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);

  // Length of an uncontrolled field; a controlled one is read from `value`.
  const [typedLength, setTypedLength] = React.useState(() => String(defaultValue ?? '').length);
  const length = value === undefined ? typedLength : String(value).length;
  const count = maxLength === undefined ? `${length}` : `${length} / ${maxLength}`;
  const countLabel =
    maxLength === undefined ? `${length} Zeichen` : `${length} von ${maxLength} Zeichen`;

  // A form reset changes the value without a change event.
  React.useEffect(() => {
    const form = innerRef.current?.form;
    if (!form) return undefined;
    const handleReset = () => {
      window.setTimeout(() => setTypedLength(innerRef.current?.value.length ?? 0));
    };
    form.addEventListener('reset', handleReset);
    return () => form.removeEventListener('reset', handleReset);
  }, []);

  return (
    <div className={rootClasses}>
      {(label || optional || showInfo) && (
        <div className="ckw-input-field__label-row">
          {label && (
            <label className="ckw-input-field__label" htmlFor={textareaId}>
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

      <div className="ckw-input-field__outer">
        <div className="ckw-input-field__inner">
          <textarea
            {...textareaProps}
            ref={innerRef}
            className="ckw-input-field__input ckw-textarea__control"
            id={textareaId}
            rows={rows}
            maxLength={maxLength}
            value={value}
            defaultValue={defaultValue}
            disabled={disabled}
            aria-invalid={hasError ? true : ariaInvalid}
            aria-describedby={describedBy}
            onChange={(event) => {
              setTypedLength(event.target.value.length);
              onChange?.(event);
            }}
          />
          {showCounter && (
            <>
              <span className="ckw-textarea__counter" aria-hidden="true">
                {count}
              </span>
              <span className="ckw-textarea__counter-label" id={counterId}>
                {countLabel}
              </span>
            </>
          )}
        </div>
      </div>

      {description && (
        <div className="ckw-input-field__description" id={descriptionId}>
          {description}
        </div>
      )}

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
