// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2909-827
// source=packages/components/src/Accordion/Accordion.tsx
// component=Accordion
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

// Items live in the Items slot; each Accordion Item renders its own template.
const items = instance.getSlot('Items');

export default {
  example: figma.code`<Accordion>
  ${items}
</Accordion>`,
  imports: ["import { Accordion } from '@ckwag/elements';"],
  id: 'accordion',
  metadata: {
    nestable: true,
  },
};
