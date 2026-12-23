import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Button } from '../Button/Button.js';
import { Dialog, DialogClose } from './Dialog.js';

const actions = (
  <>
    <Button>Speichern</Button>
    <DialogClose>
      <Button variant="secondary">Abbrechen</Button>
    </DialogClose>
  </>
);

const longContent = Array.from({ length: 60 }, (_, i) => <p key={i}>Absatz {i + 1}</p>);

function Example(props: Partial<React.ComponentProps<typeof Dialog>>) {
  return (
    <Dialog
      trigger={<Button>Öffnen</Button>}
      title="Adresse ändern"
      description="Wohin sollen wir die Rechnung senden?"
      actions={actions}
      {...props}
    >
      {props.children ?? (
        <label>
          Strasse
          <input />
        </label>
      )}
    </Dialog>
  );
}

const trigger = () => screen.getByRole('button', { name: 'Öffnen' });
const dialog = () => screen.getByRole('dialog');
const part = (name: string) => dialog().querySelector<HTMLElement>(`.ckw-dialog__${name}`)!;
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

/** Waits for the fade-in, so axe and layout see the final state. */
const settled = () => Promise.all(document.getAnimations().map((a) => a.finished));

describe('Dialog', () => {
  it('opens from the trigger and is named and described', async () => {
    render(<Example />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(trigger());
    expect(dialog()).toHaveAccessibleName('Adresse ändern');
    expect(dialog()).toHaveAccessibleDescription('Wohin sollen wir die Rechnung senden?');
  });

  it('has no aria-describedby without a description', () => {
    render(<Example defaultOpen description={undefined} />);
    expect(dialog()).not.toHaveAttribute('aria-describedby');
  });

  it('works uncontrolled with defaultOpen', async () => {
    const onOpenChange = vi.fn();
    render(<Example defaultOpen onOpenChange={onOpenChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Schliessen' }));
    await closed();
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('controlled: only follows the open prop', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Example open={false} onOpenChange={onOpenChange} />);
    await userEvent.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    rerender(<Example open onOpenChange={onOpenChange} />);
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(dialog()).toBeInTheDocument();
    rerender(<Example open={false} onOpenChange={onOpenChange} />);
    await closed();
  });

  it('closes on Escape, backdrop click, close button and DialogClose', async () => {
    await page.viewport(1280, 800);
    render(<Example />);
    const ways = [
      () => userEvent.keyboard('{Escape}'),
      () =>
        userEvent.click(document.querySelector('.ckw-dialog-overlay')!, {
          position: { x: 5, y: 5 },
        }),
      () => userEvent.click(screen.getByRole('button', { name: 'Schliessen' })),
      () => userEvent.click(screen.getByRole('button', { name: 'Abbrechen' })),
    ];
    for (const close of ways) {
      await userEvent.click(trigger());
      await settled();
      await close();
      await closed();
      await waitFor(() => expect(trigger()).toHaveFocus());
    }
  });

  it('close button: custom label, can be hidden, 44px touch target', () => {
    const { rerender } = render(<Example defaultOpen closeLabel="Fermer" />);
    const close = screen.getByRole('button', { name: 'Fermer' });
    expect(close.offsetWidth).toBe(44);
    expect(close.offsetHeight).toBe(44);
    rerender(<Example defaultOpen showClose={false} />);
    expect(screen.queryByRole('button', { name: /Fermer|Schliessen/ })).not.toBeInTheDocument();
  });

  it('focuses the dialog itself, not the first field, and traps focus', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    await waitFor(() => expect(dialog()).toHaveFocus());
    for (let i = 0; i < 6; i += 1) {
      await userEvent.tab();
      expect(dialog().contains(document.activeElement)).toBe(true);
    }
  });

  it('leaves focus on a child with autoFocus and returns it to the trigger', async () => {
    render(
      <Example>
        <input aria-label="Name" autoFocus />
      </Example>,
    );
    await userEvent.click(trigger());
    await settled();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await closed();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  function WithoutTrigger({ autoFocus = false }: { autoFocus?: boolean }) {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Erster
        </button>
        <button type="button" onClick={() => setOpen(true)}>
          Zweiter
        </button>
        <Dialog open={open} onOpenChange={setOpen} title="Titel">
          <input aria-label="Name" autoFocus={autoFocus} />
        </Dialog>
      </>
    );
  }

  it.each([false, true])(
    'without trigger returns focus to the previous element (child autoFocus: %s)',
    async (autoFocus) => {
      render(<WithoutTrigger autoFocus={autoFocus} />);
      for (const name of ['Erster', 'Zweiter']) {
        const opener = screen.getByRole('button', { name });
        await userEvent.click(opener);
        await settled();
        await userEvent.keyboard('{Escape}');
        await closed();
        await waitFor(() => expect(opener).toHaveFocus(), { timeout: 500 });
      }
    },
  );

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Example defaultOpen ref={ref} className="extra" data-testid="d" id="addr" />);
    expect(ref.current).toBe(dialog());
    expect(dialog()).toBe(screen.getByTestId('d'));
    expect(dialog()).toHaveClass('ckw-dialog', 'extra');
    expect(dialog()).toHaveAttribute('id', 'addr');
  });

  it('has no axe violations when open', async () => {
    render(<Example defaultOpen />);
    await settled();
    expect(await axe(dialog())).toHaveNoViolations();
  });

  it('has no axe violations with scrolling content', async () => {
    render(<Example defaultOpen>{longContent}</Example>);
    await settled();
    await waitFor(() => expect(part('scroll')).toHaveAttribute('tabindex', '0'));
    expect(await axe(dialog())).toHaveNoViolations();
  });
});

describe('Dialog layout', () => {
  // 414x896 is the Vitest browser default.
  afterEach(() => page.viewport(414, 896));

  const rect = (el: Element) => el.getBoundingClientRect();
  const buttons = () => ({
    save: rect(screen.getByRole('button', { name: 'Speichern' })),
    cancel: rect(screen.getByRole('button', { name: 'Abbrechen' })),
  });

  describe.each([
    { name: 'phone', width: 375, height: 812, full: true, stacked: true },
    { name: 'short landscape phone', width: 667, height: 375, full: true, stacked: false },
    { name: 'wide landscape phone', width: 844, height: 390, full: true, stacked: false },
    { name: 'desktop', width: 1280, height: 800, full: false, stacked: false },
  ])('$name ($width x $height)', ({ width, height, full, stacked }) => {
    beforeEach(() => page.viewport(width, height));

    async function open(children?: React.ReactNode) {
      render(<Example defaultOpen>{children}</Example>);
      await settled();
      return rect(dialog());
    }

    it(full ? 'fills the screen' : 'is a centred card', async () => {
      const box = await open();
      if (full) {
        expect([box.left, box.top, box.width, box.height]).toEqual([0, 0, width, height]);
      } else {
        expect(box.width).toBe(560);
        expect(box.left).toBeCloseTo((width - 560) / 2, 0);
        expect(box.top).toBeCloseTo(height - box.bottom, 0);
        expect(box.top).toBeGreaterThan(0);
      }
    });

    it(`${stacked ? 'stacks the buttons' : 'puts the buttons side by side'} in the flow`, async () => {
      const box = await open();
      const { save, cancel } = buttons();
      if (stacked) {
        expect(cancel.top).toBeGreaterThanOrEqual(save.bottom);
        expect(save.width).toBeCloseTo(cancel.width, 0);
        expect(save.width).toBeGreaterThan(width - 60);
      } else {
        expect(cancel.top).toBeCloseTo(save.top, 0);
        expect(cancel.left).toBeGreaterThanOrEqual(save.right);
      }
      expect(cancel.bottom).toBeLessThanOrEqual(box.bottom);
      expect(getComputedStyle(part('actions')).position).toBe('static');
    });

    it('scrolls only the body with long content; title and actions stay visible', async () => {
      const box = await open(longContent);
      const scroll = part('scroll');
      await waitFor(() => expect(scroll).toHaveAttribute('tabindex', '0'));
      expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight);
      expect(scroll.clientHeight).toBeGreaterThan(40);
      expect(dialog().scrollHeight).toBeLessThanOrEqual(dialog().clientHeight);
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(height);

      const title = screen.getByRole('heading', { name: 'Adresse ändern' });
      const before = rect(title).top;
      scroll.focus();
      await userEvent.keyboard('{End}');
      await waitFor(() => expect(scroll.scrollTop).toBeGreaterThan(0));
      expect(rect(title).top).toBe(before);
      expect(before).toBeGreaterThanOrEqual(0);
      const { save, cancel } = buttons();
      expect(save.top).toBeGreaterThanOrEqual(rect(scroll).bottom);
      expect(cancel.bottom).toBeLessThanOrEqual(height);
    });
  });

  it('body is not focusable while it fits, and becomes focusable when content grows', async () => {
    await page.viewport(1280, 800);
    const { rerender } = render(<Example defaultOpen />);
    expect(part('scroll')).not.toHaveAttribute('tabindex');
    rerender(<Example defaultOpen>{longContent}</Example>);
    await waitFor(() => expect(part('scroll')).toHaveAttribute('tabindex', '0'));
  });

  // A real keyboard cannot be opened here, so the visual viewport height is faked.
  it('keeps its full height under a soft keyboard and adds scroll space', async () => {
    await page.viewport(375, 812);
    render(<Example defaultOpen />);
    await settled();
    const property = (name: string) => dialog().style.getPropertyValue(`--ckw-dialog-${name}`);
    expect(property('viewport-height')).toBe('812px');
    expect(dialog()).not.toHaveAttribute('data-keyboard');

    const spy = vi.spyOn(window.visualViewport!, 'height', 'get').mockReturnValue(500);
    window.visualViewport!.dispatchEvent(new Event('resize'));
    expect(dialog()).toHaveAttribute('data-keyboard');
    expect(rect(dialog()).height).toBe(812);
    expect(property('keyboard')).toBe(`${rect(part('scroll')).bottom - 500}px`);
    spy.mockRestore();
  });
});
