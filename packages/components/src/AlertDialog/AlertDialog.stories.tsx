import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Button } from '../Button/Button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel } from './AlertDialog';

const meta = {
  title: 'Components/Alert Dialog',
  component: AlertDialog,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.alertDialog),
    docs: { source: { type: 'dynamic' } },
  },
  args: { title: '', actions: null },
} satisfies Meta<typeof AlertDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The confirm button waits for the request, so it is not wrapped in `AlertDialogAction`. */
function DeleteWithRequest() {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const remove = () => {
    setPending(true);
    timer.current = window.setTimeout(() => {
      setPending(false);
      setOpen(false);
    }, 1500);
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Escape must not close the dialog while the request runs.
        if (!pending) setOpen(next);
      }}
      trigger={<Button variant="secondary">Eintrag löschen</Button>}
      title="Zählerstand löschen?"
      description="Der Eintrag wird dauerhaft gelöscht."
      actions={
        <>
          <Button variant="destructive" loading={pending} onClick={remove}>
            Löschen
          </Button>
          <AlertDialogCancel>
            <Button variant="secondary" disabled={pending}>
              Abbrechen
            </Button>
          </AlertDialogCancel>
        </>
      }
    />
  );
}

/** For actions that delete something: the confirm button is destructive. */
export const Destructive: Story = {
  render: () => (
    <AlertDialog
      trigger={<Button variant="secondary">Eintrag löschen</Button>}
      title="Zählerstand löschen?"
      description="Der Eintrag wird dauerhaft gelöscht."
      actions={
        <>
          <AlertDialogAction>
            <Button variant="destructive">Löschen</Button>
          </AlertDialogAction>
          <AlertDialogCancel>
            <Button variant="secondary">Abbrechen</Button>
          </AlertDialogCancel>
        </>
      }
    />
  ),
};

/** For questions without data loss: the confirm button is primary. */
export const Neutral: Story = {
  render: () => (
    <AlertDialog
      trigger={<Button variant="secondary">Abmelden</Button>}
      title="Abmelden?"
      description="Für den nächsten Zugriff braucht es wieder Ihr Passwort."
      actions={
        <>
          <AlertDialogAction>
            <Button>Abmelden</Button>
          </AlertDialogAction>
          <AlertDialogCancel>
            <Button variant="secondary">Abbrechen</Button>
          </AlertDialogCancel>
        </>
      }
    />
  ),
};

/** Control `open` when the action has to finish before the dialog closes. */
export const Pending: Story = { render: () => <DeleteWithRequest /> };
