import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Button } from '../Button/Button';
import { InputField } from '../InputField/InputField';
import { Dialog, DialogClose } from './Dialog';

interface DialogPlaygroundArgs {
  title: string;
  description: string;
  showClose: boolean;
  closeLabel: string;
  showContent: boolean;
}

const meta: Meta<DialogPlaygroundArgs> = {
  title: 'Components/Dialog',
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.dialog),
    docs: {
      source: {
        transform: (code: string) =>
          `import { Button, Dialog, DialogClose, InputField } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    title: { control: 'text', description: 'Heading and accessible name.' },
    description: { control: 'text', description: 'Short text below the title. Empty hides it.' },
    showClose: {
      control: 'boolean',
      description: 'Close button in the header.',
      table: { defaultValue: { summary: 'true' } },
    },
    closeLabel: {
      control: 'text',
      description: 'Accessible name of the close button.',
      table: { defaultValue: { summary: 'Schliessen' } },
    },
    showContent: { control: 'boolean', description: 'Renders content (`children`).' },
  },
  args: {
    title: 'Zählerstand',
    description: 'Lesen Sie den Wert direkt am Zähler ab.',
    showClose: true,
    closeLabel: 'Schliessen',
    showContent: true,
  },
};

export default meta;

type Story = StoryObj<DialogPlaygroundArgs>;

export const Playground: Story = {
  name: 'Playground',
  render: ({ title, description, showClose, closeLabel, showContent }) => (
    <Dialog
      trigger={<Button>Dialog öffnen</Button>}
      title={title}
      description={description || undefined}
      showClose={showClose}
      closeLabel={closeLabel}
      actions={
        <>
          <DialogClose>
            <Button>Speichern</Button>
          </DialogClose>
          <DialogClose>
            <Button variant="secondary">Abbrechen</Button>
          </DialogClose>
        </>
      }
    >
      {showContent && <InputField label="Zählerstand" defaultValue="48213" suffix="kWh" />}
    </Dialog>
  ),
};
