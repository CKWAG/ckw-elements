// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2330-190
// source=packages/components/src/Badge/Badge.tsx
// component=Badge
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

const label = instance.getString('Label');
const status = instance.getEnum('Status', {
  Neutral: 'neutral',
  Info: 'info',
  Success: 'success',
  Warning: 'warning',
  Error: 'error',
  Brand: 'brand',
});
const size = instance.getEnum('Size', {
  Medium: 'medium',
  Small: 'small',
});
const showIcon = instance.getBoolean('Show Icon');
// Only these statuses have a default icon in code. Neutral and Brand render no icon from
// `showIcon` alone, so it is left out for them.
const hasDefaultIcon =
  status === 'info' || status === 'success' || status === 'warning' || status === 'error';

// Defaults (status neutral, size medium, no icon) are left out to keep the snippet short.
const statusProp = status && status !== 'neutral' ? ` status="${status}"` : '';
const sizeProp = size && size !== 'medium' ? ` size="${size}"` : '';

// The Figma default is the placeholder icon, which stands for "the status icon". Only a swapped
// icon is written out. Neutral and Brand have no status icon, so they keep the placeholder.
const icon = showIcon ? instance.getInstanceSwap('Icon') : undefined;
const connectedIcon = icon && icon.type === 'INSTANCE' && icon.hasCodeConnect() ? icon : undefined;
const writeIcon =
  connectedIcon && (!hasDefaultIcon || connectedIcon.codeConnectId() !== 'icon-placeholder');
const iconProp = !showIcon
  ? ''
  : writeIcon
    ? figma.code` showIcon icon={${connectedIcon.executeTemplate().example}}`
    : hasDefaultIcon
      ? ' showIcon'
      : '';

export default {
  example: figma.code`<Badge${statusProp}${sizeProp}${iconProp}>${label}</Badge>`,
  imports: ["import { Badge } from '@ckwag/elements';"],
  id: 'badge',
  metadata: {
    nestable: true,
  },
};
