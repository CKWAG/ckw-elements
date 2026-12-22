import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Select } from './Select.js';

const options = [
  { value: 'ch', label: 'Schweiz' },
  { value: 'de', label: 'Deutschland' },
  { value: 'at', label: 'Österreich', disabled: true },
];

describe('Select', () => {
  it('renders a combobox named by its label with the placeholder', () => {
    render(<Select label="Land" options={options} placeholder="Land wählen" />);
    const trigger = screen.getByRole('combobox', { name: 'Land' });
    expect(trigger).toHaveTextContent('Land wählen');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on click and selects an option when uncontrolled', async () => {
    const onValueChange = vi.fn();
    render(<Select label="Land" options={options} onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox', { name: 'Land' });
    await userEvent.click(trigger);
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('option', { name: 'Deutschland' }));
    expect(onValueChange).toHaveBeenCalledWith('de');
    await waitFor(() => expect(trigger).toHaveTextContent('Deutschland'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows defaultValue', () => {
    render(<Select label="Land" options={options} defaultValue="ch" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Schweiz');
  });

  it('keeps the given value when controlled until the parent updates it', async () => {
    const onValueChange = vi.fn();
    render(<Select label="Land" options={options} value="ch" onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox');
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Deutschland' }));
    expect(onValueChange).toHaveBeenCalledWith('de');
    expect(trigger).toHaveTextContent('Schweiz');
  });

  it('works with the keyboard', async () => {
    render(<Select label="Land" options={options} />);
    await userEvent.tab();
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    // Radix highlights the first option on open, ArrowDown moves to the second.
    await waitFor(() => expect(screen.getByRole('option', { name: 'Schweiz' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(screen.getByRole('option', { name: 'Deutschland' })).toHaveAttribute(
        'data-highlighted',
      ),
    );
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(trigger).toHaveTextContent('Deutschland');
    expect(trigger).toHaveFocus();
  });

  it('closes with Escape without changing the value', async () => {
    render(<Select label="Land" options={options} defaultValue="ch" />);
    await userEvent.click(screen.getByRole('combobox'));
    await screen.findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByRole('combobox')).toHaveTextContent('Schweiz');
  });

  it('supports controlled open state and reports changes', async () => {
    const onOpenChange = vi.fn();
    render(<Select label="Land" options={options} open={false} onOpenChange={onOpenChange} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('supports defaultOpen', async () => {
    render(<Select label="Land" options={options} defaultOpen />);
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  it('does not allow selecting disabled options', async () => {
    const onValueChange = vi.fn();
    render(<Select label="Land" options={options} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('combobox'));
    const disabled = await screen.findByRole('option', { name: 'Österreich' });
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(disabled, { force: true });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('cannot be opened when disabled', async () => {
    render(<Select label="Land" options={options} disabled />);
    const trigger = screen.getByRole('combobox');
    expect(trigger).toBeDisabled();
    await userEvent.click(trigger, { force: true });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows the error state with aria-invalid and a linked description', () => {
    render(
      <Select
        label="Land"
        options={options}
        errorText="Bitte wählen"
        description="Pflichtfeld"
        aria-describedby="extern"
      />,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    const ids = trigger.getAttribute('aria-describedby')?.split(' ') ?? [];
    expect(ids).toHaveLength(3);
    expect(ids[0]).toBe('extern');
    expect(document.getElementById(ids[1])).toHaveTextContent('Pflichtfeld');
    expect(document.getElementById(ids[2])).toHaveTextContent('Bitte wählen');
  });

  it('is not invalid without an error', () => {
    render(<Select label="Land" options={options} />);
    expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-invalid');
  });

  it('marks the trigger as required', () => {
    render(<Select label="Land" options={options} required />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-required', 'true');
  });

  it('renders the optional hint and an info button with type=button', async () => {
    const onInfoClick = vi.fn();
    render(
      <Select
        label="Land"
        options={options}
        optional
        showInfo
        onInfoClick={onInfoClick}
        infoLabel="Mehr"
      />,
    );
    expect(screen.getByText('(optional)')).toBeInTheDocument();
    const info = screen.getByRole('button', { name: 'Mehr' });
    expect(info).toHaveAttribute('type', 'button');
    await userEvent.click(info);
    expect(onInfoClick).toHaveBeenCalled();
  });

  it('forwards ref to the trigger, className to the root and id to the trigger', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const { container } = render(
      <Select label="Land" options={options} ref={ref} className="extra" id="land" />,
    );
    expect(ref.current).toBe(screen.getByRole('combobox'));
    expect(ref.current).toHaveAttribute('id', 'land');
    expect(container.firstElementChild).toHaveClass('ckw-select', 'extra');
  });

  it('submits the selected value with the form', async () => {
    const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      return Object.fromEntries(new FormData(e.currentTarget));
    });
    render(
      <form onSubmit={onSubmit}>
        <Select label="Land" options={options} name="land" defaultValue="ch" />
        <button type="submit">Senden</button>
      </form>,
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(await screen.findByRole('option', { name: 'Deutschland' }));
    await userEvent.click(screen.getByRole('button', { name: 'Senden' }));
    expect(onSubmit).toHaveReturnedWith({ land: 'de' });
  });

  it('focuses the trigger, not the hidden native select, on an invalid submit', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Select label="Land" options={options} name="land" required />
        <button type="submit">Senden</button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Senden' }));
    expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Land' })).toHaveFocus());
  });

  it('passes native and ARIA props to the trigger', async () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    render(
      <>
        <Select
          label="Land"
          options={options}
          data-testid="trigger"
          aria-label="Wohnland"
          title="Land"
          onFocus={onFocus}
          onBlur={onBlur}
        />
        <button type="button">Weiter</button>
      </>,
    );
    const trigger = screen.getByTestId('trigger');
    expect(trigger).toBe(screen.getByRole('combobox', { name: 'Wohnland' }));
    expect(trigger).toHaveAttribute('title', 'Land');
    await userEvent.tab();
    expect(onFocus).toHaveBeenCalled();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Weiter' })).toHaveFocus();
    expect(onBlur).toHaveBeenCalled();
  });

  it('uses a German default name for the info button', () => {
    render(<Select label="Land" options={options} showInfo />);
    expect(screen.getByRole('button', { name: 'Weitere Informationen' })).toBeInTheDocument();
  });

  it('renders the description in a div so block content is valid', () => {
    render(<Select label="Land" options={options} description={<p>Absatz</p>} />);
    expect(screen.getByText('Absatz').parentElement?.tagName).toBe('DIV');
  });

  it('shows a visible focus change in the error state', async () => {
    render(<Select label="Land" options={options} errorText="Fehler" />);
    const trigger = screen.getByRole('combobox');
    expect(getComputedStyle(trigger).outlineColor).toBe('rgba(0, 0, 0, 0)');
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    // The outline colour has a 150 ms transition; poll until it ends on a visible colour.
    await expect.poll(() => getComputedStyle(trigger).outlineColor).toMatch(/^rgb\(/);
  });

  it('has no axe violations (closed and open)', async () => {
    const { container } = render(
      <Select label="Land" options={options} description="Hilfe" errorText="Fehler" />,
    );
    // KNOWN_ISSUES.md "Token colour contrast": placeholder text (text-tertiary) is 3.05:1.
    const placeholder = ['[data-placeholder] > .ckw-select__value > span'];
    expect(await axe(container, { contrastExclude: placeholder })).toHaveNoViolations();

    await userEvent.click(screen.getByRole('combobox'));
    const listbox = await screen.findByRole('listbox');
    expect(await axe(listbox)).toHaveNoViolations();
  });
});
