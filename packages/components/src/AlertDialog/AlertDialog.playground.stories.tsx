import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Button } from '../Button/Button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel } from './AlertDialog';

interface AlertDialogPlaygroundArgs {
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant: 'primary' | 'destructive';
}

const meta: Meta<AlertDialogPlaygroundArgs> = {
  title: 'Components/Alert Dialog',
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.alertDialog),
    docs: {
      source: {
        transform: (code: string) =>
          `import { AlertDialog, AlertDialogAction, AlertDialogCancel, Button } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    title: { control: 'text', description: 'The question and accessible name.' },
    description: { control: 'text', description: 'The consequence. Empty hides it.' },
    confirmLabel: { control: 'text', description: 'Label of the confirm button.' },
    confirmVariant: {
      control: { type: 'inline-radio' },
      options: ['primary', 'destructive'],
      description: '`variant` of the confirm Button.',
    },
  },
  args: {
    title: 'Zählerstand löschen?',
    description: 'Der Eintrag wird dauerhaft gelöscht.',
    confirmLabel: 'Löschen',
    confirmVariant: 'destructive',
  },
};

export default meta;

type Story = StoryObj<AlertDialogPlaygroundArgs>;

export const Playground: Story = {
  name: 'Playground',
  render: ({ title, description, confirmLabel, confirmVariant }) => (
    <AlertDialog
      trigger={<Button variant="secondary">Dialog öffnen</Button>}
      title={title}
      description={description || undefined}
      actions={
        <>
          <AlertDialogAction>
            <Button variant={confirmVariant}>{confirmLabel}</Button>
          </AlertDialogAction>
          <AlertDialogCancel>
            <Button variant="secondary">Abbrechen</Button>
          </AlertDialogCancel>
        </>
      }
    />
  ),
};
