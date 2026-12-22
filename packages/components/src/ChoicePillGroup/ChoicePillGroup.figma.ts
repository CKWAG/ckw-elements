// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2878-884
// source=packages/components/src/ChoicePillGroup/ChoicePillGroup.tsx
// component=ChoicePillGroup
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

const label = instance.getString('Label');
const optional = instance.getBoolean('Show Optional');
const showInfo = instance.getBoolean('Show Info');
const description = instance.getBoolean('Show Description')
  ? instance.getString('Description')
  : '';
const errorText = instance.getEnum('State', { Error: true })
  ? instance.getString('Error Text')
  : '';
const disabled = instance.getEnum('State', { Disabled: true });

// The options are the nested Choice Pill instances in the Options slot.
const toValue = (text: string) => text.toLowerCase().replace(/[^a-z0-9äöü]+/g, '-');
const quote = (text: string) => text.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const pills = instance
  .findLayers((layer) => layer.type === 'INSTANCE' && layer.name.startsWith('Choice Pill'))
  .filter((layer) => layer.type === 'INSTANCE');
let selected = '';
const options = pills
  .map((pill) => {
    const text = pill.getString('Label');
    const pillDisabled = pill.getEnum('State', { Disabled: true });
    if (pill.getEnum('Selected', { True: true })) selected = toValue(text);
    return `\n    { value: '${toValue(text)}', label: '${quote(text)}'${
      pillDisabled ? ', disabled: true' : ''
    } },`;
  })
  .join('');

export default {
  example: figma.code`<ChoicePillGroup
  label="${label}"
  options={[${options}
  ]}${selected ? `\n  defaultValue="${selected}"` : ''}${
    description ? `\n  description="${description}"` : ''
  }${errorText ? `\n  errorText="${errorText}"` : ''}${optional ? '\n  optional' : ''}${
    showInfo ? '\n  showInfo' : ''
  }${disabled ? '\n  disabled' : ''}
/>`,
  imports: ["import { ChoicePillGroup } from '@ckwag/elements';"],
  id: 'choice-pill-group',
  metadata: {
    nestable: true,
  },
};
