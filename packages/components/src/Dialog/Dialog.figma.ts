// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2958-2811
// source=packages/components/src/Dialog/Dialog.tsx
// component=Dialog
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

// iOS and Android use native components, which have no React code. Breakpoint has no prop:
// the CSS switches to full screen below 768px.
const platform = instance.getEnum('Platform', { Web: 'web', iOS: 'ios', Android: 'android' });

const title = instance.getString('Title');
const description = instance.getBoolean('Show Description')
  ? instance.getString('Description')
  : '';
const showClose = instance.getBoolean('Show Close');
const content = instance.getBoolean('Show Content') ? instance.getSlot('Content') : undefined;
const actions = instance.getSlot('Actions');

const escape = (text: string) => text.replace(/"/g, '&quot;');
const descriptionProp = description ? `\n  description="${escape(description)}"` : '';
const closeProp = showClose ? '' : '\n  showClose={false}';
const actionsProp = actions
  ? figma.code`
  // Primary action first. Wrap dismissing buttons in <DialogClose>.
  actions={<>${actions}</>}`
  : '';

const webExample = figma.code`<Dialog
  trigger={<Button>Öffnen</Button>}
  title="${escape(title || '')}"${descriptionProp}${closeProp}${actionsProp}
>
  ${content}
</Dialog>`;

export default {
  example:
    platform === 'ios'
      ? figma.code`// Native iOS Sheet: no React code.`
      : platform === 'android'
        ? figma.code`// Native Android Bottom sheet: no React code.`
        : webExample,
  imports:
    platform === 'ios' || platform === 'android'
      ? []
      : ["import { Button, Dialog, DialogClose } from '@ckwag/elements';"],
  id: 'dialog',
  metadata: {
    nestable: true,
  },
};
