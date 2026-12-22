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
  .findLayers(
    (node) => node.type === 'INSTANCE' && node.name === (isApple ? 'Option' : 'Segment'),
    {
      // The Apple options sit inside the nested control's slot.
      traverseInstances: isApple === true,
    },
  )
  .filter((node) => node.type === 'INSTANCE');

// Only CKW segments carry icons; the Apple control is text only.
const showsIcon = (segment: (typeof segments)[number]) =>
  !isApple && segment.getBoolean('Show Icon');
const showsLabel = (segment: (typeof segments)[number]) =>
  isApple || segment.getBoolean('Show Label');
const hasIcons = segments.some(showsIcon);
// Compact: only the active segment shows its label, the others are icon only.
const isCompact =
  hasIcons &&
  segments.some((segment) => !showsLabel(segment)) &&
  segments.some(
    (segment) => showsLabel(segment) && segment.getEnum('State', { Active: true }) === true,
  );

let activeValue = '';
const usedValues = new Set<string>();
const items = segments.map((segment, index) => {
  const label = isApple ? segment.getString('Title') : segment.getString('Label');
  // Slug of the label (letters, digits, dashes), so the value is safe inside a JSX attribute.
  const slug = (label || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const base = slug || `segment-${index + 1}`;
  // The default instance has several segments with the same label ("Label"):
  // keep values unique so the pasted code has one radio per value.
  let value = base;
  for (let n = index + 1; usedValues.has(value); n += 1) value = `${base}-${n}`;
  usedValues.add(value);
  const active = isApple
    ? segment.getEnum('Is Selected', { True: true })
    : segment.getEnum('State', { Active: true });
  if (active) activeValue = value;
  // JSON.stringify escapes quotes and backslashes in labels; empty labels are left out.
  const props = [`value: ${JSON.stringify(value)}`];
  // An icon-only segment needs its label as accessible name.
  const labelKey = isCompact || showsLabel(segment) ? 'label' : "'aria-label'";
  if (label) props.push(`${labelKey}: ${JSON.stringify(label)}`);
  const icon = showsIcon(segment) ? segment.getInstanceSwap('Icon') : undefined;
  const iconCode =
    icon && icon.type === 'INSTANCE' && icon.hasCodeConnect()
      ? figma.code`, icon: ${icon.executeTemplate().example}`
      : '';
  return figma.code`{ ${props.join(', ')}${iconCode} }`;
});
const segmentList = items.reduce(
  (list, item, index) => figma.code`${list}${index ? ', ' : ''}${item}`,
  figma.code``,
);
const contentModeProp = hasIcons
  ? `  contentMode="${isCompact ? 'icon-compact' : 'icon-label'}"\n`
  : '';

export default {
  // aria-label is a placeholder: name the group after what it switches.
  example: figma.code`<SegmentedControl
  aria-label="Ansicht" // TODO: describe what the control switches
  segments={[${segmentList}]}
${contentModeProp}${activeValue ? `  value="${activeValue}"\n` : ''}  onValueChange={setValue}
/>`,
  imports: ["import { SegmentedControl } from '@ckwag/elements';"],
  id: 'segmented-control',
  metadata: {
    nestable: true,
  },
};
