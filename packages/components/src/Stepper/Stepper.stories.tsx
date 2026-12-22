import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Button } from '../Button';
import { Stepper } from './Stepper';
import type { StepperStep } from './Stepper';

const move: StepperStep[] = [
  { label: 'Angaben' },
  { label: 'Bisherige Wohnsituation' },
  { label: 'Neue Wohnsituation' },
  { label: 'Kontakt' },
  { label: 'Kontrolle' },
];

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.stepper),
    docs: { source: { type: 'dynamic' } },
  },
  args: {
    steps: move,
    currentStep: 3,
  },
} satisfies Meta<typeof Stepper>;

export default meta;

type Story = StoryObj<typeof meta>;

const listStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '32px',
  // Room for the focus ring: Chromatic crops snapshots to the story's own box.
  padding: 'var(--spacing-2xs)',
};

/** Start, middle and finished flow. */
export const Progress: Story = {
  render: () => (
    <div style={listStyle}>
      <Stepper aria-label="Start" breakpoint="desktop" steps={move} currentStep={1} />
      <Stepper aria-label="Mitte" breakpoint="desktop" steps={move} currentStep={3} />
      <Stepper aria-label="Abgeschlossen" breakpoint="desktop" steps={move} currentStep={6} />
    </div>
  ),
};

/** Mobile layout, used below 768px. */
export const Mobile: Story = {
  render: () => (
    <div style={{ maxWidth: '360px' }}>
      <Stepper breakpoint="mobile" steps={move} currentStep={3} />
    </div>
  ),
};

/** Completed steps are buttons. Go back and the filled-in steps stay reachable. */
export const Clickable: Story = {
  render: function ClickableStory() {
    const [current, setCurrent] = React.useState(4);
    const [furthest, setFurthest] = React.useState(4);
    const goTo = (step: number) => {
      setCurrent(step);
      setFurthest((reached) => Math.max(reached, step));
    };
    return (
      <div style={listStyle}>
        <Stepper
          breakpoint="desktop"
          steps={move.map((step, index) => ({ ...step, completed: index + 1 < furthest }))}
          currentStep={current}
          onStepClick={goTo}
        />
        <Button
          size="small"
          style={{ alignSelf: 'center' }}
          onClick={() => goTo(Math.min(current + 1, move.length))}
        >
          Weiter
        </Button>
      </div>
    );
  },
};
