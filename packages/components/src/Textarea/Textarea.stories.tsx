import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Textarea } from './Textarea';
import type { TextareaProps } from './Textarea';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.textarea),
  },
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

const columnStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--spacing-xl)',
  // Room for the focus ring: Chromatic crops snapshots to the story's own box.
  padding: 'var(--spacing-2xs)',
  width: '320px',
};

const states: Array<[string, TextareaProps]> = [
  ['Default', {}],
  ['Hover', { className: 'ckw-input-field--state-hover' }],
  ['Active', { className: 'ckw-input-field--state-active' }],
  ['Error', { errorText: 'Error text' }],
  ['Disabled', { disabled: true }],
];

/** Basic textarea with a label and a placeholder. */
export const Basic: Story = {
  args: { label: 'Bemerkungen', placeholder: 'Placeholder', optional: true },
};

/** All states without a value. */
export const Empty: Story = {
  render: () => (
    <div style={columnStyle}>
      {states.map(([name, props]) => (
        <Textarea key={name} label={name} placeholder="Placeholder" {...props} />
      ))}
    </div>
  ),
};

/** All states with a value. */
export const Filled: Story = {
  render: () => (
    <div style={columnStyle}>
      {states.map(([name, props]) => (
        <Textarea
          key={name}
          label={name}
          defaultValue="Die Klingel beim Eingang ist defekt."
          {...props}
        />
      ))}
    </div>
  ),
};

/** Help text, info button, character counter and a long text that grows the field. */
export const Specials: Story = {
  render: () => (
    <div style={columnStyle}>
      <Textarea label="Bemerkungen" description="Zum Beispiel Hinweise zur Schlüsselübergabe." />
      <Textarea label="Info" showInfo />
      <Textarea
        label="Nachricht"
        showCounter
        maxLength={500}
        defaultValue="Die Klingel beim Eingang ist defekt."
      />
      <Textarea
        label="Langer Text"
        defaultValue={'Die Klingel beim Eingang ist seit dem Wochenende defekt.\n'.repeat(5)}
      />
    </div>
  ),
};
