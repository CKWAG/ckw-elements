// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2859-864
// source=packages/components/src/Textarea/Textarea.tsx
// component=Textarea
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

const label = instance.getString('Label');
const placeholder = instance.getString('Placeholder');
const optional = instance.getBoolean('Show Optional');
const showInfo = instance.getBoolean('Show Info');
const description = instance.getBoolean('Show Description')
  ? instance.getString('Description')
  : '';
const showCounter = instance.getBoolean('Show Counter');
// The Figma counter is one text such as "0 / 500"; code derives it from maxLength.
const maxLength = showCounter ? instance.getString('Counter').split('/')[1]?.trim() : '';
const isError = instance.getEnum('State', { Error: true });
const disabled = instance.getEnum('State', { Disabled: true });
const filled = instance.getEnum('Filled', { True: true });
const errorText =
  isError && instance.getBoolean('Show Error') ? instance.getString('Error Text') : '';
const value = filled ? instance.getString('Input') : '';

export default {
  example: figma.code`<Textarea label="${label}" placeholder="${placeholder}"${
    value ? ` defaultValue="${value}"` : ''
  }${description ? ` description="${description}"` : ''}${optional ? ' optional' : ''}${showInfo ? ' showInfo' : ''}${
    showCounter ? ' showCounter' : ''
  }${maxLength ? ` maxLength={${maxLength}}` : ''}${errorText ? ` errorText="${errorText}"` : ''}${disabled ? ' disabled' : ''} />`,
  imports: ["import { Textarea } from '@ckwag/elements';"],
  id: 'textarea',
  metadata: {
    nestable: true,
  },
};
