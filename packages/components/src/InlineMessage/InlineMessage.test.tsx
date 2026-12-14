import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { InlineMessage } from './InlineMessage.js';
import type { InlineMessageStatus } from './InlineMessage.js';

const statuses: [InlineMessageStatus, string][] = [
  ['info', 'Hinweis'],
  ['success', 'Erfolg'],
  ['warning', 'Warnung'],
  ['error', 'Fehler'],
  ['promo', 'Angebot'],
];

describe('InlineMessage', () => {
  it('renders as a note by default, with title and body', () => {
    render(<InlineMessage title="Zählerstand fehlt">Bitte erfassen Sie den Stand.</InlineMessage>);
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('Zählerstand fehlt');
    expect(note).toHaveTextContent('Bitte erfassen Sie den Stand.');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each(['status', 'alert'] as const)('accepts role="%s" for dynamic messages', (role) => {
    render(
      <InlineMessage role={role} status="error">
        Speichern fehlgeschlagen.
      </InlineMessage>,
    );
    expect(screen.getByRole(role)).toHaveTextContent('Speichern fehlgeschlagen.');
  });

  it.each(statuses)('exposes the %s status as text when the icon is hidden', (status, label) => {
    render(
      <InlineMessage status={status} showIcon={false} title="Titel">
        Text
      </InlineMessage>,
    );
    // the prefix is read before the title, so the status never depends on colour alone
    expect(screen.getByRole('note').textContent).toMatch(new RegExp(`^${label}: Titel`));
  });

  it('puts the status prefix before the body when there is no title', () => {
    render(<InlineMessage status="warning">Lieferung verzögert.</InlineMessage>);
    expect(screen.getByRole('note').textContent).toMatch(/^Warnung: Lieferung verzögert\.$/);
  });

  it('lets consumers override or remove the status prefix', () => {
    const { rerender } = render(
      <InlineMessage status="promo" statusLabel="Neu">
        Jetzt verfügbar.
      </InlineMessage>,
    );
    expect(screen.getByRole('note').textContent).toMatch(/^Neu: Jetzt verfügbar\.$/);
    rerender(
      <InlineMessage status="error" statusLabel="">
        Fehler: Zahlung abgelehnt.
      </InlineMessage>,
    );
    expect(screen.getByRole('note').textContent).toMatch(/^Fehler: Zahlung abgelehnt\.$/);
  });

  it('hides the status icon and a custom icon from assistive technology', () => {
    const { container, rerender } = render(<InlineMessage>Text</InlineMessage>);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.closest('[aria-hidden="true"]')).not.toBeNull();

    rerender(<InlineMessage icon={<svg data-testid="custom" />}>Text</InlineMessage>);
    expect(screen.getByTestId('custom').closest('[aria-hidden="true"]')).not.toBeNull();

    rerender(<InlineMessage showIcon={false}>Text</InlineMessage>);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('renders actions as reachable controls', async () => {
    const onClick = vi.fn();
    render(
      <InlineMessage
        actionsPosition="end"
        actions={
          <>
            <a href="#details">Mehr erfahren</a>
            <button type="button" onClick={onClick}>
              Jetzt erfassen
            </button>
          </>
        }
      >
        Text
      </InlineMessage>,
    );
    expect(screen.getByRole('link', { name: 'Mehr erfahren' })).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Mehr erfahren' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Jetzt erfassen' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('has no close button unless dismissible', () => {
    render(<InlineMessage>Text</InlineMessage>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('dismisses on click and calls onDismiss (uncontrolled)', async () => {
    const onDismiss = vi.fn();
    render(
      <InlineMessage dismissible onDismiss={onDismiss}>
        Tipp
      </InlineMessage>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Schliessen' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it.each(['{Enter}', ' '])('dismisses with the keyboard (%s)', async (key) => {
    const onDismiss = vi.fn();
    render(
      <InlineMessage dismissible onDismiss={onDismiss} dismissLabel="Hinweis schliessen">
        Tipp
      </InlineMessage>,
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Hinweis schliessen' })).toHaveFocus();
    await userEvent.keyboard(key);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('stays visible until the parent closes it (controlled)', async () => {
    const onDismiss = vi.fn();
    const { rerender } = render(
      <InlineMessage open dismissible onDismiss={onDismiss}>
        Tipp
      </InlineMessage>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Schliessen' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('note')).toBeInTheDocument();

    rerender(
      <InlineMessage open={false} dismissible onDismiss={onDismiss}>
        Tipp
      </InlineMessage>,
    );
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('can start hidden when uncontrolled', () => {
    render(<InlineMessage defaultOpen={false}>Tipp</InlineMessage>);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('does not submit a surrounding form when dismissed', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <InlineMessage dismissible>Tipp</InlineMessage>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Schliessen' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('forwards ref, className and native props to the root', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <InlineMessage ref={ref} className="extra" data-testid="m" id="msg" aria-label="Zahlung">
        Text
      </InlineMessage>,
    );
    const root = screen.getByTestId('m');
    expect(ref.current).toBe(root);
    expect(root).toHaveClass('ckw-inline-message', 'extra');
    expect(root).toHaveAttribute('id', 'msg');
    expect(screen.getByRole('note', { name: 'Zahlung' })).toBe(root);
  });

  it.each(statuses.map(([status]) => status))('has no axe violations (%s)', async (status) => {
    const { container } = render(
      <>
        <InlineMessage
          status={status}
          title="Statusmeldung"
          dismissible
          actions={<a href="#details">Mehr erfahren</a>}
        >
          Hier steht eine kurze Erklärung.
        </InlineMessage>
        <InlineMessage status={status} showIcon={false} breakpoint="mobile">
          Ohne Icon.
        </InlineMessage>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
