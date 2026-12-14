import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { RadioGroup } from './RadioGroup.js';

const options = [
  { value: 'strom', label: 'Strom', description: 'Nur Strom' },
  { value: 'gas', label: 'Gas' },
  { value: 'waerme', label: 'Wärme', disabled: true },
];

describe('RadioGroup', () => {
  it('renders a radiogroup with one radio per option', () => {
    render(<RadioGroup label="Produkt" options={options} />);
    expect(screen.getByRole('radiogroup', { name: 'Produkt' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Strom' })).toBeInTheDocument();
  });

  it('selects on click (uncontrolled) and honours defaultValue', async () => {
    render(<RadioGroup label="Produkt" options={options} defaultValue="gas" />);
    expect(screen.getByRole('radio', { name: 'Gas' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Strom' }));
    expect(screen.getByRole('radio', { name: 'Strom' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Gas' })).not.toBeChecked();
  });

  it('stays on the given value when controlled and reports changes', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup label="Produkt" options={options} value="gas" onValueChange={onValueChange} />,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Strom' }));
    expect(onValueChange).toHaveBeenCalledWith('strom');
    expect(screen.getByRole('radio', { name: 'Gas' })).toBeChecked();
  });

  it('moves and selects with the arrow keys, skipping disabled options', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        label="Produkt"
        options={options}
        defaultValue="strom"
        onValueChange={onValueChange}
      />,
    );
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Strom' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Gas' })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith('gas');
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Strom' })).toBeChecked();
  });

  it('disables single options and the whole group', async () => {
    const { rerender } = render(<RadioGroup label="Produkt" options={options} />);
    expect(screen.getByRole('radio', { name: 'Wärme' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: 'Gas' })).toBeEnabled();
    rerender(<RadioGroup label="Produkt" options={options} disabled />);
    screen.getAllByRole('radio').forEach((r) => expect(r).toBeDisabled());
  });

  it('wires option descriptions and group error', () => {
    render(<RadioGroup label="Produkt" options={options} errorText="Bitte wählen" />);
    expect(screen.getByRole('radio', { name: 'Strom' })).toHaveAccessibleDescription('Nur Strom');
    const group = screen.getByRole('radiogroup', { name: 'Produkt' });
    expect(group).toHaveAccessibleDescription('Bitte wählen');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('radio', { name: 'Gas' })).toBeInvalid();
  });

  it('marks the group as required', () => {
    render(<RadioGroup label="Produkt" options={options} required />);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
    expect(screen.getByRole('radio', { name: 'Gas' })).toBeRequired();
  });

  it('forwards ref, className and native props to the group', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<RadioGroup ref={ref} label="P" options={options} className="custom" data-testid="g" />);
    expect(ref.current).toBe(screen.getByTestId('g'));
    expect(ref.current).toHaveClass('custom');
  });

  it('submits the selected value under the given name', async () => {
    render(
      <form data-testid="form">
        <RadioGroup label="Produkt" options={options} name="produkt" />
      </form>,
    );
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(new FormData(form).get('produkt')).toBeNull();
    await userEvent.click(screen.getByRole('radio', { name: 'Gas' }));
    expect(new FormData(form).get('produkt')).toBe('gas');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <RadioGroup
        label="Produkt"
        description="Wählen Sie eins"
        options={options}
        errorText="Fehler"
        showInfo
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
