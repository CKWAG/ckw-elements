// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2958-3584
// source=packages/components/src/AlertDialog/AlertDialog.tsx
// component=AlertDialog
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

// iOS and Android use native components, which have no React code. Breakpoint has no prop.
const platform = instance.getEnum('Platform', { Web: 'web', iOS: 'ios', Android: 'android' });

const title = instance.getString('Title');
const description = instance.getString('Description');
const actions = instance.getSlot('Actions');

const escape = (text: string) => text.replace(/"/g, '&quot;');
const descriptionProp = description ? `\n  description="${escape(description)}"` : '';

const webExample = figma.code`<AlertDialog
  trigger={<Button variant="secondary">Öffnen</Button>}
  title="${escape(title || '')}"${descriptionProp}
  // Confirm first, wrapped in <AlertDialogAction>, then the cancel button in <AlertDialogCancel>.
  actions={<>${actions}</>}
/>`;

export default {
  example:
    platform === 'ios'
      ? figma.code`// Native iOS Alert: no React code.`
      : platform === 'android'
        ? figma.code`// Native Android Basic dialog: no React code.`
        : webExample,
  imports:
    platform === 'ios' || platform === 'android'
      ? []
      : [
          "import { AlertDialog, AlertDialogAction, AlertDialogCancel, Button } from '@ckwag/elements';",
        ],
  id: 'alert-dialog',
  metadata: {
    nestable: true,
  },
};
