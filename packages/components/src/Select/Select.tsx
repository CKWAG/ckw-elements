'use client';

import React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import {
  IconCheck,
  IconChevronDown,
  IconInformation,
  IconWarningCircleFilled,
} from '@ckwag/elements-icons';
import '../InputField/InputField.css';
import './Select.css';

export interface SelectOption {
  /** Value submitted with the form and passed to onValueChange. */
  value: string;
  /** Visible text of the option. */
  label: string;
  /** Option cannot be selected. */
  disabled?: boolean;
}

/**
 * Native and ARIA props of the trigger button that Select passes through. Props that Select
 * defines itself, or that Radix controls, are left out.
 */
type SelectTriggerNativeProps = Omit<
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'dir'
  | 'children'
  | 'asChild'
  | 'type'
  | 'className'
  | 'id'
  | 'form'
  | 'name'
  | 'disabled'
  | 'placeholder'
  | 'aria-describedby'
>;

export interface SelectProps extends SelectTriggerNativeProps {
  /** Label text above the field. */
  label: string;
  /** Options shown in the list. */
  options: SelectOption[];
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string;
  /** Called when the user picks an option. */
  onValueChange?: (value: string) => void;
  /** Text shown while nothing is selected. */
  placeholder?: string;
  /** Help text shown below the field. */
  description?: React.ReactNode;
  /** Error text shown below the field. A non-empty string triggers the error state. */
  errorText?: string;
  /** Shows "(optional)" next to the label. */
  optional?: boolean;
  /** Shows an info button next to the label. */
  showInfo?: boolean;
  /** Info button click handler. */
  onInfoClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Accessible name of the info button. Default "Weitere Informationen". */
  infoLabel?: string;
  /** Id of the `<form>` the hidden native select belongs to, when not nested in it. */
  form?: string;
  /** Additional ids of elements that describe the field, merged with description and error. */
  'aria-describedby'?: string;
  /** Disables the whole field. */
  disabled?: boolean;
  /** Marks the field as required for form validation. */
  required?: boolean;
  /** Form field name; renders a hidden native select for form submission. */
  name?: string;
  /** Id of the trigger, wired to the label. Auto-generated when omitted. */
  id?: string;
  /** Opens the list initially (uncontrolled). */
  defaultOpen?: boolean;
  /** Controlled open state of the list. */
  open?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Additional CSS class names on the root element. */
  className?: string;
}

/**
 * Select lets users pick one option from a list.
 *
 * Built on the Radix Select primitive for keyboard support, focus handling,
 * typeahead and screen reader semantics; styled with CKW semantic tokens and
 * sharing label, field, description and error styles with Input Field.
 * Native and ARIA props (`onFocus`, `onBlur`, `aria-label`, `data-*` …) go to the trigger.
 *
 * When `required` and empty, an invalid submit focuses the trigger instead of Radix's hidden
 * native select (see KNOWN_ISSUES.md "Required Select focuses the hidden native select").
 */
export const Select = React.forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    label,
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder = 'Bitte wählen',
    description,
    errorText,
    optional = false,
    showInfo = false,
    onInfoClick,
    infoLabel = 'Weitere Informationen',
    form,
    'aria-describedby': ariaDescribedBy,
    disabled = false,
    required,
    name,
    id,
    defaultOpen,
    open,
    onOpenChange,
    className,
    'aria-invalid': ariaInvalid,
    'aria-required': ariaRequired,
    ...triggerProps
  },
  ref,
) {
  const reactId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  // Radix validates through a hidden native <select>; on an invalid submit the browser would
  // focus it. `invalid` does not bubble, so catch it in the capture phase (KNOWN_ISSUES.md).
  React.useEffect(() => {
    const root = rootRef.current;
    const handleInvalid = (event: Event) => {
      if (!(event.target instanceof HTMLSelectElement)) return;
      event.preventDefault();
      root?.querySelector<HTMLButtonElement>('.ckw-select__trigger')?.focus();
    };
    root?.addEventListener('invalid', handleInvalid, true);
    return () => root?.removeEventListener('invalid', handleInvalid, true);
  }, []);
  const triggerId = id ?? `ckw-select-${reactId}`;
  const hasError = Boolean(errorText);
  const descriptionId = description ? `ckw-select-description-${reactId}` : undefined;
  const errorId = hasError ? `ckw-select-error-${reactId}` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, errorId].filter(Boolean).join(' ') || undefined;
  const rootClasses = [
    'ckw-input-field',
    'ckw-select',
    hasError && 'ckw-input-field--error',
    disabled && 'ckw-input-field--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses} ref={rootRef}>
      <div className="ckw-input-field__label-row">
        <label className="ckw-input-field__label" htmlFor={triggerId}>
          {label}
        </label>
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

      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange}
        disabled={disabled}
        required={required}
        name={name}
        form={form}
      >
        <div className="ckw-input-field__outer">
          <SelectPrimitive.Trigger
            {...triggerProps}
            ref={ref}
            id={triggerId}
            className="ckw-input-field__inner ckw-select__trigger"
            aria-invalid={hasError ? true : ariaInvalid}
            aria-required={required ? true : ariaRequired}
            aria-describedby={describedBy}
          >
            <span className="ckw-select__value">
              <SelectPrimitive.Value placeholder={placeholder} />
            </span>
            <SelectPrimitive.Icon className="ckw-select__chevron">
              <IconChevronDown size={20} aria-hidden="true" />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
        </div>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            className="ckw-select__content"
            position="popper"
            side="bottom"
            align="start"
            sideOffset={8}
          >
            <SelectPrimitive.Viewport className="ckw-select__viewport">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="ckw-select__item"
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="ckw-select__check">
                    <IconCheck size={20} aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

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
