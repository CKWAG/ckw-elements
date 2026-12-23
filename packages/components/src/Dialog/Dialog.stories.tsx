import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { AlertDialog, AlertDialogAction, AlertDialogCancel } from '../AlertDialog/AlertDialog';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { InputField } from '../InputField/InputField';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { Dialog, DialogClose } from './Dialog';

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.dialog),
    docs: { source: { type: 'dynamic' } },
  },
  args: { title: '' },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

const energyTypes = [
  { value: 'strom', label: 'Strom' },
  { value: 'waerme', label: 'Wärme' },
];

function MeterFields({ onChange }: { onChange?: () => void }) {
  return (
    <>
      <SegmentedControl
        aria-label="Energieart"
        segments={energyTypes}
        name="energy"
        onValueChange={onChange}
      />
      <InputField
        label="Zählerstand"
        name="reading"
        defaultValue="48213"
        suffix="kWh"
        inputMode="numeric"
        onChange={onChange}
      />
      <InputField label="Ablesedatum" name="date" defaultValue="23.12.2026" onChange={onChange} />
      <Checkbox label="Bestätigung per E-Mail" name="confirmation" onCheckedChange={onChange} />
    </>
  );
}

/** A short form. The submit button sits in the footer and points to the form with `form`. */
function MeterReading() {
  const [open, setOpen] = React.useState(false);
  const formId = React.useId();

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Zählerstand erfassen</Button>}
      title="Zählerstand"
      description="Lesen Sie den Wert direkt am Zähler ab."
      actions={
        <>
          <Button type="submit" form={formId}>
            Speichern
          </Button>
          <DialogClose>
            <Button variant="secondary">Abbrechen</Button>
          </DialogClose>
        </>
      }
    >
      <form
        id={formId}
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-m)' }}
        onSubmit={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
      >
        <MeterFields />
      </form>
    </Dialog>
  );
}

/** Asks before closing once something was changed. */
function UnsavedInput() {
  const [open, setOpen] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  const [asking, setAsking] = React.useState(false);

  const close = () => {
    setOpen(false);
    setDirty(false);
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) setOpen(true);
          else if (dirty) setAsking(true);
          else close();
        }}
        trigger={<Button>Zählerstand bearbeiten</Button>}
        title="Zählerstand"
        actions={
          <>
            <Button onClick={close}>Speichern</Button>
            <DialogClose>
              <Button variant="secondary">Abbrechen</Button>
            </DialogClose>
          </>
        }
      >
        <MeterFields onChange={() => setDirty(true)} />
      </Dialog>
      <AlertDialog
        open={asking}
        onOpenChange={setAsking}
        title="Ohne Speichern schliessen?"
        description="Ihre Eingaben gehen verloren."
        actions={
          <>
            <AlertDialogAction>
              <Button variant="destructive" onClick={close}>
                Schliessen
              </Button>
            </AlertDialogAction>
            <AlertDialogCancel>
              <Button variant="secondary">Abbrechen</Button>
            </AlertDialogCancel>
          </>
        }
      />
    </>
  );
}

const paragraphStyle: React.CSSProperties = { margin: 0 };

/** Form with a primary and a secondary action. */
export const Form: Story = { render: () => <MeterReading /> };

/** Only the content scrolls; title and buttons stay in place. */
export const LongContent: Story = {
  name: 'Long Content',
  render: () => (
    <Dialog
      trigger={<Button variant="secondary">Hinweise zur Ablesung</Button>}
      title="Hinweise zur Ablesung"
      actions={
        <DialogClose>
          <Button>Schliessen</Button>
        </DialogClose>
      }
    >
      {Array.from({ length: 12 }, (_, index) => (
        <p key={index} style={paragraphStyle}>
          Lesen Sie alle Ziffern vor dem Komma ab. Bei einem Doppeltarifzähler notieren Sie den Wert
          für den Hochtarif und den Wert für den Niedertarif einzeln.
        </p>
      ))}
    </Dialog>
  ),
};

/** Use `onOpenChange` and an Alert Dialog to ask before unsaved input is lost. */
export const UnsavedChanges: Story = {
  name: 'Unsaved Changes',
  render: () => <UnsavedInput />,
};
