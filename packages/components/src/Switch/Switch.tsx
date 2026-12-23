'use client';

import React from 'react';
import './Switch.css';

export interface SwitchProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'role' | 'size' | 'children'
> {
  /** Checked state (controlled). */
  checked?: boolean;
  /** Initial checked state (uncontrolled). */
  defaultChecked?: boolean;
  /** Called with the new checked state when the user toggles the switch. */
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * Switch turns one setting on or off and takes effect immediately. For a choice that is only
 * saved with a form, use Checkbox.
 *
 * It is the control only: give it an accessible name with a `<label htmlFor>` or `aria-label`.
 * Renders a native `<input type="checkbox" role="switch">`; `className` goes to the wrapper,
 * the ref and all other props to the input.
 */
export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, onChange, onCheckedChange, ...rest },
  ref,
) {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    onCheckedChange?.(event.target.checked);
  };

  return (
    <span className={['ckw-switch', className].filter(Boolean).join(' ')}>
      <input
        {...rest}
        ref={ref}
        type="checkbox"
        role="switch"
        className="ckw-switch__input"
        onChange={handleChange}
      />
      <span className="ckw-switch__track" aria-hidden="true">
        <span className="ckw-switch__thumb" />
      </span>
    </span>
  );
});
