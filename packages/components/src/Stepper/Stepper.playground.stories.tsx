import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Stepper } from './Stepper';

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.stepper),
    docs: {
      source: {
        transform: (code: string) => `import { Stepper } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    steps: { control: 'object', description: 'Steps: { label, completed? }[]' },
    currentStep: {
      control: { type: 'number', min: 1 },
      description: 'Current step, starting at 1.',
    },
    breakpoint: { control: 'inline-radio', options: ['auto', 'desktop', 'mobile'] },
    completedLabel: { control: 'text', description: 'Screen reader text for completed steps.' },
    formatCounter: { control: false },
    onStepClick: { control: false },
    className: { control: false, table: { disable: true } },
  },
  args: {
    steps: [
      { label: 'Angaben' },
      { label: 'Wohnsituation' },
      { label: 'Kontakt' },
      { label: 'Kontrolle' },
    ],
    currentStep: 2,
    breakpoint: 'auto',
    completedLabel: 'erledigt',
  },
} satisfies Meta<typeof Stepper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  name: 'Playground',
};
