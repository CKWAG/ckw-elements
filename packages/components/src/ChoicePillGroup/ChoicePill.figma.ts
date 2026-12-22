// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2878-1158
// source=packages/components/src/ChoicePillGroup/ChoicePillGroup.tsx
// component=ChoicePillGroup
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

// A single pill only exists inside a group: in code it is one entry of `options`.
const instance = figma.selectedInstance;

const label = instance.getString('Label');
const disabled = instance.getEnum('State', { Disabled: true });
const value = label.toLowerCase().replace(/[^a-z0-9äöü]+/g, '-');
const quote = (text: string) => text.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

export default {
  example: figma.code`{ value: '${value}', label: '${quote(label)}'${
    disabled ? ', disabled: true' : ''
  } }`,
  imports: ["import type { ChoicePillOption } from '@ckwag/elements';"],
  id: 'choice-pill',
  metadata: {
    nestable: true,
  },
};
