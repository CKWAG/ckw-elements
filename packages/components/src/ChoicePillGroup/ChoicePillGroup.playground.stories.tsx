import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { ChoicePillGroup } from './ChoicePillGroup';

const meta = {
  title: 'Components/Choice Pill Group',
  component: ChoicePillGroup,
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.choicePillGroup),
    docs: {
      source: {
        transform: (code: string) =>
          `import { ChoicePillGroup } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Group label, usually the question.' },
    description: { control: 'text', description: 'Help text below the label.' },
    errorText: { control: 'text', description: 'Error text; shows the error state when set.' },
    optional: { control: 'boolean', description: 'Show "(optional)" next to the label.' },
    showInfo: { control: 'boolean', description: 'Show an info button next to the label.' },
    disabled: { control: 'boolean', description: 'Disable all options.' },
    options: {
      control: 'object',
      description: 'Options: { value, label, disabled? }[]',
    },
    defaultValue: { control: 'text', description: 'Initially selected value.' },
    value: { control: false, table: { disable: true } },
    onValueChange: { control: false, table: { disable: true } },
    onInfoClick: { control: false, table: { disable: true } },
    className: { control: false, table: { disable: true } },
  },
  args: {
    label: 'Wohnen Sie zur Miete oder im Wohneigentum?',
    description: '',
    errorText: '',
    optional: false,
    showInfo: false,
    disabled: false,
    defaultValue: 'eigentum',
    options: [
      { value: 'miete', label: 'Miete' },
      { value: 'eigentum', label: 'Wohneigentum' },
    ],
  },
} satisfies Meta<typeof ChoicePillGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  name: 'Playground',
  render: (args) => <ChoicePillGroup key={args.defaultValue} {...args} />,
};
