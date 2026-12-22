// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2909-818
// source=packages/components/src/Accordion/Accordion.tsx
// component=AccordionItem
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

// Open and State=Hover/Focus are interaction state; only Disabled is a prop.
const disabled = instance.getEnum('State', { Disabled: true });
const open = instance.getEnum('Open', { True: true });
const title = instance.getString('Title');
const summary = instance.getBoolean('Show Summary') ? instance.getString('Summary') : '';
const iconLayer = instance.getBoolean('Show Icon') ? instance.getInstanceSwap('Icon') : undefined;
const icon = iconLayer && iconLayer.type === 'INSTANCE' ? iconLayer.executeTemplate().example : '';
const content = open ? instance.getSlot('Content') : undefined;

// The item id is not a Figma property: derive it from the title.
const value = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default {
  example: figma.code`<AccordionItem value="${value}"${icon ? ' icon={' : ''}${icon}${icon ? '}' : ''} title="${title}"${summary ? ` summary="${summary}"` : ''}${disabled ? ' disabled' : ''}>
  ${content ?? '{/* content */}'}
</AccordionItem>`,
  imports: ["import { AccordionItem } from '@ckwag/elements';"],
  id: 'accordion-item',
  metadata: {
    nestable: true,
  },
};
