'use client';

import React from 'react';
import { ChoiceGroup } from '../ChoiceGroup/ChoiceGroup.js';
import type { ChoiceGroupBaseProps } from '../ChoiceGroup/ChoiceGroup.js';
import { ChoicePill } from './ChoicePill.js';
import './ChoicePillGroup.css';

export interface ChoicePillOption {
  /** Value submitted with the form and passed to onValueChange. */
  value: string;
  /** Short visible text of the pill. */
  label: React.ReactNode;
  /** Option cannot be selected. */
  disabled?: boolean;
}

export interface ChoicePillGroupProps extends ChoiceGroupBaseProps {
  /** Options shown as pills, left to right. */
  options: ChoicePillOption[];
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string;
  /** Called with the value of the option the user picks. */
  onValueChange?: (value: string) => void;
  /** Form field name shared by all pills. Auto-generated when omitted. */
  name?: string;
  /** One option must be chosen for form validation. */
  required?: boolean;
}

/**
 * ChoicePillGroup lets users pick exactly one of a few short answers ("Ja" / "Nein").
 *
 * Behaves like RadioGroup (native radios with one shared name inside `role="radiogroup"`),
 * only the options look like pills and wrap onto new lines on narrow screens.
 * The ref points to the group element; native div props are passed through.
 */
export const ChoicePillGroup = React.forwardRef<HTMLDivElement, ChoicePillGroupProps>(
  function ChoicePillGroup(
    { options, value, defaultValue, onValueChange, name, required, className, ...groupProps },
    ref,
  ) {
    const reactId = React.useId();
    const groupName = name ?? `ckw-choice-pill-group-${reactId}`;
    // Uncontrolled: the native radios own the state, so form.reset() stays in sync.
    const isControlled = value !== undefined;

    return (
      <ChoiceGroup
        ref={ref}
        role="radiogroup"
        required={required}
        className={['ckw-choice-pill-group', className].filter(Boolean).join(' ')}
        {...groupProps}
      >
        {options.map((option) => (
          <ChoicePill
            key={option.value}
            name={groupName}
            value={option.value}
            label={option.label}
            checked={isControlled ? value === option.value : undefined}
            defaultChecked={isControlled ? undefined : defaultValue === option.value}
            disabled={option.disabled}
            required={required}
            onSelect={onValueChange}
          />
        ))}
      </ChoiceGroup>
    );
  },
);
