import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Textarea } from './Textarea';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.textarea),
    docs: {
      source: {
        transform: (code: string) => `import { Textarea } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Label above the field (else pass aria-label).' },
    placeholder: { control: 'text', description: 'Placeholder text shown when empty.' },
    description: { control: 'text', description: 'Help text below the field.' },
    errorText: { control: 'text', description: 'Error text. Shows the error state.' },
    optional: { control: 'boolean', description: 'Show "(optional)" next to the label.' },
    showInfo: { control: 'boolean', description: 'Show an info button next to the label.' },
    showCounter: { control: 'boolean', description: 'Show the character counter.' },
    maxLength: { control: 'number', description: 'Character limit.' },
    disabled: { control: 'boolean', description: 'Whether the field is disabled.' },
    rows: { control: 'number', description: 'Initial number of rows. Default 4.' },
    onChange: { control: false, table: { disable: true } },
    onInfoClick: { control: false, table: { disable: true } },
    className: { control: false, table: { disable: true } },
  },
  args: {
    label: 'Bemerkungen',
    placeholder: 'Placeholder',
    description: '',
    errorText: '',
    optional: false,
    showInfo: false,
    showCounter: true,
    maxLength: 500,
    disabled: false,
    rows: 4,
  },
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  name: 'Playground',
  render: (args) => (
    <div style={{ maxWidth: '320px' }}>
      <Textarea {...args} />
    </div>
  ),
};
