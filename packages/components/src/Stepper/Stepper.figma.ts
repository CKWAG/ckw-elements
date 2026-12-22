// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2887-862
// source=packages/components/src/Stepper/Stepper.tsx
// component=Stepper
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

const variant = instance.getEnum('Breakpoint', { Desktop: 'desktop', Mobile: 'mobile' });
const quote = (text: string) => text.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

// Desktop: the steps are the Step Item instances in the Steps slot.
const items = instance
  .findLayers((layer) => layer.type === 'INSTANCE' && layer.name.startsWith('Step Item'))
  .filter((layer) => layer.type === 'INSTANCE');
let currentStep = 1;
let labels = items.map((item, index) => {
  if (item.getEnum('State', { Current: true })) currentStep = index + 1;
  return item.getString('Label');
});

// Mobile only knows the counter ("Schritt 3 von 5") and the current title.
if (variant === 'mobile') {
  const [current = 1, total = 1] = (instance.getString('Counter').match(/\d+/g) ?? []).map(Number);
  currentStep = current;
  labels = Array.from({ length: total }, (_, index) =>
    index + 1 === current ? instance.getString('Title') : `Schritt ${index + 1}`,
  );
}

const steps = labels.map((label) => `\n    { label: '${quote(label)}' },`).join('');

// Breakpoint is left out: the code default `auto` follows the viewport.
export default {
  example: figma.code`<Stepper
  steps={[${steps}
  ]}
  currentStep={${currentStep}}
  onStepClick={goToStep}
/>`,
  imports: ["import { Stepper } from '@ckwag/elements';"],
  id: 'stepper',
  metadata: {
    nestable: true,
  },
};
