'use client';

import React from 'react';
import { ChoiceGroupContext } from '../ChoiceGroup/ChoiceGroup.js';

interface ChoicePillProps {
  /** Shared name of all pills in the group (needed for native arrow-key navigation). */
  name: string;
  value: string;
  label: React.ReactNode;
  /** Checked state when the group is controlled. */
  checked?: boolean;
  /** Initial checked state when the group is uncontrolled. */
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  onSelect?: (value: string) => void;
}

/**
 * One option of a ChoicePillGroup: a native `<input type="radio">`, invisible but covering the
 * whole pill, with the pill drawn behind it. Internal, rendered by ChoicePillGroup.
 */
export function ChoicePill({
  name,
  value,
  label,
  checked,
  defaultChecked,
  disabled,
  required,
  onSelect,
}: ChoicePillProps) {
  const group = React.useContext(ChoiceGroupContext);
  const isDisabled = Boolean(disabled || group?.disabled);
  const isInvalid = Boolean(group?.invalid);
  const rootClasses = [
    'ckw-choice-pill',
    isInvalid && 'ckw-choice-pill--error',
    isDisabled && 'ckw-choice-pill--disabled',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label className={rootClasses}>
      <input
        type="radio"
        className="ckw-choice-pill__input"
        name={name}
        value={value}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={() => onSelect?.(value)}
        disabled={isDisabled}
        required={required}
        aria-invalid={isInvalid || undefined}
      />
      <span className="ckw-choice-pill__label">{label}</span>
    </label>
  );
}
