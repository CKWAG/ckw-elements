import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconHouse, IconPeople, IconRuler } from '@ckwag/elements-icons';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { RadioGroup } from '../RadioGroup/RadioGroup';
import { Accordion, AccordionItem } from './Accordion';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.accordion),
    docs: { source: { type: 'dynamic' } },
  },
  args: { children: null },
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

const canvasStyle: React.CSSProperties = {
  maxWidth: '400px',
  padding: 'var(--spacing-xl)',
  borderRadius: 'var(--border-radius-s)',
  backgroundColor: 'var(--background-canvas)',
};

const homeTypes = [
  { value: 'Wohnung', label: 'Wohnung' },
  { value: 'Einfamilienhaus', label: 'Einfamilienhaus' },
  { value: 'Mehrfamilienhaus', label: 'Mehrfamilienhaus' },
];

/** Home profile from MyCKW: the header shows the current answer. */
function HomeProfile(props: { type?: 'single' | 'multiple' }) {
  const [home, setHome] = React.useState('Wohnung');

  return (
    <div style={canvasStyle}>
      <Accordion {...(props.type === 'multiple' ? { type: 'multiple' } : {})}>
        <AccordionItem value="home" icon={<IconHouse />} title="Haustyp" summary={home}>
          <RadioGroup
            label="Wie wohnen Sie?"
            options={homeTypes}
            value={home}
            onValueChange={setHome}
          />
        </AccordionItem>
        <AccordionItem value="area" icon={<IconRuler />} title="Wohnfläche" summary="120 m²">
          Die Wohnfläche steht in Ihrem Mietvertrag.
        </AccordionItem>
        <AccordionItem value="people" icon={<IconPeople />} title="Personen" summary="2">
          Alle Personen, die regelmässig bei Ihnen wohnen.
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/** One item open at a time: opening an item closes the other one. */
export const Single: Story = { render: () => <HomeProfile /> };

/** Several items can stay open. */
export const Multiple: Story = { render: () => <HomeProfile type="multiple" /> };

/** Without icon or summary, with a long title and a disabled item. */
export const Options: Story = {
  render: () => (
    <div style={canvasStyle}>
      <Accordion defaultValue="open">
        <AccordionItem value="open" title="Was zählt zur Wohnfläche und was nicht?">
          Alle beheizten Räume. Keller und Estrich zählen nicht.
        </AccordionItem>
        <AccordionItem value="icon" icon={<IconHouse />} title="Haustyp">
          Wohnung
        </AccordionItem>
        <AccordionItem value="disabled" title="Heizung" summary="Wärmepumpe" disabled>
          Nicht änderbar.
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
