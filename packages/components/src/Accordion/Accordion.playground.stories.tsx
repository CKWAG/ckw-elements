import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconHouse, IconRuler } from '@ckwag/elements-icons';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Accordion, AccordionItem } from './Accordion';

interface AccordionPlaygroundArgs {
  type: 'single' | 'multiple';
  showIcon: boolean;
  title: string;
  summary: string;
  disabled: boolean;
}

const meta: Meta<AccordionPlaygroundArgs> = {
  title: 'Components/Accordion',
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.accordion),
    docs: {
      source: {
        transform: (code: string) =>
          `import { Accordion, AccordionItem } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    type: {
      control: { type: 'inline-radio' },
      options: ['single', 'multiple'],
      description: 'One or several items open at a time.',
      table: { defaultValue: { summary: 'single' } },
    },
    showIcon: { control: 'boolean', description: 'Leading icon (`AccordionItem icon`).' },
    title: { control: 'text', description: 'Title of the first item.' },
    summary: { control: 'text', description: 'Current value next to the title.' },
    disabled: { control: 'boolean', description: 'Disables the first item.' },
  },
  args: {
    type: 'single',
    showIcon: true,
    title: 'Haustyp',
    summary: 'Wohnung',
    disabled: false,
  },
};

export default meta;

type Story = StoryObj<AccordionPlaygroundArgs>;

export const Playground: Story = {
  name: 'Playground',
  render: ({ type, showIcon, title, summary, disabled }) => (
    <div
      style={{
        maxWidth: '400px',
        padding: 'var(--spacing-xl)',
        borderRadius: 'var(--border-radius-s)',
        backgroundColor: 'var(--background-canvas)',
      }}
    >
      <Accordion key={type} {...(type === 'multiple' ? { type: 'multiple' } : {})}>
        <AccordionItem
          value="first"
          icon={showIcon ? <IconHouse /> : undefined}
          title={title}
          summary={summary}
          disabled={disabled}
        >
          Wie wohnen Sie?
        </AccordionItem>
        <AccordionItem
          value="second"
          icon={showIcon ? <IconRuler /> : undefined}
          title="Wohnfläche"
          summary="120 m²"
        >
          Die Wohnfläche steht in Ihrem Mietvertrag.
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
