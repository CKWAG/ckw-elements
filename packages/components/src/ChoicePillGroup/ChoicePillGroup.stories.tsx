import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { ChoicePillGroup } from './ChoicePillGroup';
import type { ChoicePillOption } from './ChoicePillGroup';

const housing: ChoicePillOption[] = [
  { value: 'miete', label: 'Miete' },
  { value: 'eigentum', label: 'Wohneigentum' },
];

const question = 'Wohnen Sie zur Miete oder im Wohneigentum?';

const meta = {
  title: 'Components/Choice Pill Group',
  component: ChoicePillGroup,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.choicePillGroup),
    docs: { source: { type: 'dynamic' } },
  },
  args: {
    label: question,
    options: housing,
  },
} satisfies Meta<typeof ChoicePillGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

const groupsStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '32px',
  // Room for the focus ring: Chromatic crops snapshots to the story's own box.
  padding: 'var(--spacing-2xs)',
};

/** Tab moves into the group, the arrow keys move and select. */
export const Basic: Story = {
  args: { defaultValue: 'eigentum' },
};

/** States. Hover and focus are forced for documentation. */
export const States: Story = {
  render: () => (
    <div style={groupsStyle}>
      <ChoicePillGroup label="Default" options={housing} defaultValue="eigentum" />
      <ChoicePillGroup
        label="Hover"
        options={housing}
        defaultValue="eigentum"
        className="ckw-choice-pill-group--state-hover"
      />
      <ChoicePillGroup
        label="Focus"
        options={housing}
        defaultValue="eigentum"
        className="ckw-choice-pill-group--state-focus"
      />
      <ChoicePillGroup label="Error" options={housing} errorText="Bitte wählen Sie eine Option." />
      <ChoicePillGroup label="Disabled" options={housing} defaultValue="eigentum" disabled />
    </div>
  ),
};

/** Help text, optional hint and info button, exactly like Input Field. */
export const Specials: Story = {
  args: {
    description: 'So können wir Ihren Strom richtig zuordnen.',
    optional: true,
    showInfo: true,
  },
};

/** On narrow screens the pills wrap onto the next line. */
export const Wrapping: Story = {
  render: () => (
    <div style={{ maxWidth: '280px' }}>
      <ChoicePillGroup
        label="Sind Sie bereits CKW-Kundin oder -Kunde?"
        options={[
          { value: 'ja', label: 'Ja, ich bin Kunde' },
          { value: 'nein', label: 'Nein, noch nicht' },
          { value: 'unsicher', label: 'Weiss ich nicht' },
        ]}
      />
    </div>
  ),
};

/** Controlled: the selected value lives in the parent. */
export const Controlled: Story = {
  render: function ControlledStory(args) {
    const [value, setValue] = React.useState('miete');
    return <ChoicePillGroup {...args} value={value} onValueChange={setValue} />;
  },
};
