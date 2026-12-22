'use client';

import React from 'react';
import { ChoiceGroup } from '../ChoiceGroup/ChoiceGroup.js';
import type { ChoiceGroupBaseProps } from '../ChoiceGroup/ChoiceGroup.js';
import { Radio } from './Radio.js';

export interface RadioGroupOption {
  /** Value submitted with the form and passed to onValueChange. */
  value: string;
  /** Visible text of the option. */
  label: React.ReactNode;
  /** Help text below the option label. */
  description?: React.ReactNode;
  /** Option cannot be selected. */
  disabled?: boolean;
}

export interface RadioGroupProps extends ChoiceGroupBaseProps {
  /** Options shown as radios, top to bottom. */
  options: RadioGroupOption[];
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string;
  /** Called with the value of the option the user picks. */
  onValueChange?: (value: string) => void;
  /** Form field name shared by all radios. Auto-generated when omitted. */
  name?: string;
  /** One option must be chosen for form validation. */
  required?: boolean;
}

/**
 * RadioGroup lets users pick exactly one option from a short list.
 *
 * Native `<input type="radio">` elements with one shared name inside `role="radiogroup"`,
 * labelled by the group label: Tab moves into the group, the arrow keys move and select,
 * like the WAI-ARIA radio group pattern. Label, help and error text match Input Field.
 * The ref points to the group element; native div props are passed through.
 */
export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { options, value, defaultValue, onValueChange, name, required, ...groupProps },
  ref,
) {
  const reactId = React.useId();
  const groupName = name ?? `ckw-radio-group-${reactId}`;
  // Uncontrolled: the native radios own the state (defaultChecked), so form.reset() and the
  // browser stay in sync with what is shown. Controlled: `value` sets `checked`.
  const isControlled = value !== undefined;

  return (
    <ChoiceGroup ref={ref} role="radiogroup" required={required} {...groupProps}>
      {options.map((option) => (
        <Radio
          key={option.value}
          name={groupName}
          value={option.value}
          label={option.label}
          description={option.description}
          checked={isControlled ? value === option.value : undefined}
          defaultChecked={isControlled ? undefined : defaultValue === option.value}
          disabled={option.disabled}
          required={required}
          onSelect={onValueChange}
        />
      ))}
    </ChoiceGroup>
  );
});
