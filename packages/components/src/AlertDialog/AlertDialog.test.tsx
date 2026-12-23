import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Button } from '../Button/Button.js';
import { AlertDialog, AlertDialogAction, AlertDialogCancel } from './AlertDialog.js';

function Example({
  onDelete,
  ...props
}: Partial<React.ComponentProps<typeof AlertDialog>> & { onDelete?: () => void }) {
  return (
    <AlertDialog
      trigger={<Button>Öffnen</Button>}
      title="Zähler löschen?"
      description="Die Messwerte gehen verloren."
      actions={
        <>
          <AlertDialogAction>
            <Button variant="destructive" onClick={onDelete}>
              Löschen
            </Button>
          </AlertDialogAction>
          <AlertDialogCancel>
            <Button variant="secondary">Abbrechen</Button>
          </AlertDialogCancel>
        </>
      }
      {...props}
    />
  );
}

const trigger = () => screen.getByRole('button', { name: 'Öffnen' });
const dialog = () => screen.getByRole('alertdialog');
const cancel = () => screen.getByRole('button', { name: 'Abbrechen' });
const confirm = () => screen.getByRole('button', { name: 'Löschen' });
const closed = () =>
  waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
const settled = () => Promise.all(document.getAnimations().map((a) => a.finished));

describe('AlertDialog', () => {
  it('has role alertdialog, a name, a description and focus on Cancel', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    expect(dialog()).toHaveAccessibleName('Zähler löschen?');
    expect(dialog()).toHaveAccessibleDescription('Die Messwerte gehen verloren.');
    await waitFor(() => expect(cancel()).toHaveFocus());
  });

  it('has no aria-describedby without a description', () => {
    render(<Example defaultOpen description={undefined} />);
    expect(dialog()).not.toHaveAttribute('aria-describedby');
  });

  it('closes through Action, Cancel and Escape and returns focus to the trigger', async () => {
    const onDelete = vi.fn();
    const onOpenChange = vi.fn();
    render(<Example onDelete={onDelete} onOpenChange={onOpenChange} />);
    for (const close of [
      () => userEvent.click(confirm()),
      () => userEvent.click(cancel()),
      () => userEvent.keyboard('{Escape}'),
    ]) {
      await userEvent.click(trigger());
      await settled();
      await close();
      await closed();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      await waitFor(() => expect(trigger()).toHaveFocus());
    }
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('Enter right after opening cancels, it does not confirm', async () => {
    const onDelete = vi.fn();
    render(<Example onDelete={onDelete} />);
    await userEvent.click(trigger());
    await waitFor(() => expect(cancel()).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await closed();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('does not close on a backdrop click', async () => {
    await page.viewport(1280, 800);
    const onOpenChange = vi.fn();
    render(<Example defaultOpen onOpenChange={onOpenChange} />);
    await settled();
    await userEvent.click(document.querySelector('.ckw-dialog-overlay')!, {
      position: { x: 5, y: 5 },
    });
    expect(dialog()).toHaveAttribute('data-state', 'open');
    expect(onOpenChange).not.toHaveBeenCalled();
    await page.viewport(414, 896);
  });

  it('controlled: follows the open prop, unwrapped buttons do not close', async () => {
    const onOpenChange = vi.fn();
    const onClick = vi.fn();
    const actions = <Button onClick={onClick}>Speichern</Button>;
    const { rerender } = render(<Example open onOpenChange={onOpenChange} actions={actions} />);
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(dialog()).toBeInTheDocument();
    rerender(<Example open={false} onOpenChange={onOpenChange} actions={actions} />);
    await closed();
  });

  it('without trigger returns focus to the previously focused element', async () => {
    function Controlled() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Entfernen
          </button>
          <Example trigger={undefined} open={open} onOpenChange={setOpen} />
        </>
      );
    }
    render(<Controlled />);
    const opener = screen.getByRole('button', { name: 'Entfernen' });
    await userEvent.click(opener);
    await waitFor(() => expect(cancel()).toHaveFocus());
    await userEvent.click(cancel());
    await closed();
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Example defaultOpen ref={ref} className="extra" data-testid="d" />);
    expect(ref.current).toBe(dialog());
    expect(dialog()).toBe(screen.getByTestId('d'));
    expect(dialog()).toHaveClass('ckw-dialog', 'ckw-alert-dialog', 'extra');
  });

  it('has no axe violations when open', async () => {
    render(<Example defaultOpen />);
    await settled();
    expect(await axe(dialog())).toHaveNoViolations();
  });
});

describe('AlertDialog layout', () => {
  // 414x896 is the Vitest browser default.
  afterEach(() => page.viewport(414, 896));

  const rect = (el: Element) => el.getBoundingClientRect();
  const long = 'Dieser Vorgang kann nicht rückgängig gemacht werden. '.repeat(80);

  describe.each([
    { name: 'phone', width: 375, height: 812, stacked: true },
    { name: 'short landscape phone', width: 667, height: 375, stacked: false },
    { name: 'wide short landscape', width: 844, height: 390, stacked: false },
    { name: 'desktop', width: 1280, height: 800, stacked: false },
  ])('$name ($width x $height)', ({ width, height, stacked }) => {
    async function open(description?: string) {
      await page.viewport(width, height);
      render(<Example defaultOpen {...(description ? { description } : {})} />);
      await settled();
      return rect(dialog());
    }

    it('stays a centred card', async () => {
      const box = await open();
      // 480px at most; narrower screens get the width minus the margins.
      expect(box.width).toBeCloseTo(Math.min(480, width - 32), 0);
      expect(box.left).toBeCloseTo((width - box.width) / 2, 0);
      expect(box.top).toBeCloseTo(height - box.bottom, 0);
      expect(box.top).toBeGreaterThan(0);
      const a = rect(confirm());
      const c = rect(cancel());
      if (stacked) expect(c.top).toBeGreaterThanOrEqual(a.bottom);
      else expect(c.top).toBeCloseTo(a.top, 0);
      expect(c.bottom).toBeLessThanOrEqual(box.bottom);
    });

    it('scrolls a long description and keeps title and buttons visible', async () => {
      const box = await open(long);
      const scroll = dialog().querySelector<HTMLElement>('.ckw-dialog__scroll')!;
      await waitFor(() => expect(scroll).toHaveAttribute('tabindex', '0'));
      expect(scroll.clientHeight).toBeGreaterThan(40);
      expect(dialog().scrollHeight).toBeLessThanOrEqual(dialog().clientHeight);
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(height);
      expect(rect(screen.getByRole('heading')).top).toBeGreaterThanOrEqual(box.top);
      expect(rect(confirm()).top).toBeGreaterThanOrEqual(rect(scroll).bottom);
      expect(rect(cancel()).bottom).toBeLessThanOrEqual(box.bottom);
    });
  });
});
