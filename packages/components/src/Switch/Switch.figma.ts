// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2931-1233
// source=packages/components/src/Switch/Switch.tsx
// component=Switch
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

// Platform=iOS and Platform=Android hold the Apple and Material switches. They exist in Figma
// only until the native components are built, so they get a note instead of React code.
const nativePlatform = instance.getEnum('Platform', { iOS: 'iOS', Android: 'Android' });
const checked = instance.getEnum('Checked', { True: true });
const disabled = instance.getEnum('State', { Disabled: true });

// aria-label is a placeholder: name the switch after the setting.
const webExample = figma.code`<Switch
  aria-label="Einstellung" // TODO: name the setting, or connect a <label htmlFor>
${checked ? '  defaultChecked\n' : ''}${disabled ? '  disabled\n' : ''}/>`;

export default {
  example: nativePlatform
    ? figma.code`// Native ${nativePlatform} switch: no code component yet.`
    : webExample,
  imports: nativePlatform ? [] : ["import { Switch } from '@ckwag/elements';"],
  id: 'switch',
  metadata: {
    nestable: true,
  },
};
