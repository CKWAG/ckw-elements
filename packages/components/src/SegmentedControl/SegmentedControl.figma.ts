// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=931-29325
// source=packages/components/src/SegmentedControl/SegmentedControl.tsx
// component=SegmentedControl
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

// Platform=iOS holds the native Apple control (nested instance "Segmented Control" with
// "Option" instances); Web and Android hold CKW "Segment" instances. Match exact names so
// the nested Apple control is never mistaken for a segment.
const isApple = instance.getEnum('Platform', { iOS: true });

const segments = instance
  .findLayers((node) => node.type === 'INSTANCE' && node.name === (isApple ? 'Option' : 'Segment'))
  .filter((node) => node.type === 'INSTANCE');

let activeValue = '';
const items = segments.map((segment, index) => {
  const label = isApple ? segment.getString('Title') : segment.getString('Label');
  const value = label ? label.toLowerCase().replace(/\s+/g, '-') : `segment-${index + 1}`;
  const active = isApple
    ? segment.getEnum('Is Selected', { True: true })
    : segment.getEnum('State', { Active: true });
  if (active) activeValue = value;
  return `{ value: '${value}', label: '${label}' }`;
});

export default {
  example: figma.code`<SegmentedControl
  segments={[${items.join(', ')}]}
  activeValue="${activeValue}"
  onChange={setActiveValue}
/>`,
  imports: ["import { SegmentedControl } from '@ckwag/elements';"],
  id: 'segmented-control',
  metadata: {
    nestable: true,
  },
};
