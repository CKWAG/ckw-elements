'use client';

import React from 'react';
import { ChoiceGroup } from '../ChoiceGroup/ChoiceGroup.js';
import type { ChoiceGroupBaseProps } from '../ChoiceGroup/ChoiceGroup.js';

export interface CheckboxGroupProps extends ChoiceGroupBaseProps {
  /** The Checkbox options of the group. */
  children: React.ReactNode;
}

/**
 * CheckboxGroup puts several Checkboxes under one question, with optional help text and one
 * error text for the whole group (`role="group"` labelled by the question). Its `disabled` and
 * `errorText` reach every Checkbox inside. The ref points to the group element and native
 * div props are passed through.
 */
export const CheckboxGroup = React.forwardRef<HTMLDivElement, CheckboxGroupProps>(
  function CheckboxGroup({ children, ...props }, ref) {
    return (
      <ChoiceGroup ref={ref} role="group" {...props}>
        {children}
      </ChoiceGroup>
    );
  },
);
