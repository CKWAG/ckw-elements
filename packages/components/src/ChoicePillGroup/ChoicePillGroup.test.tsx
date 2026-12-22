import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { ChoicePillGroup } from './ChoicePillGroup.js';

const options = [
  { value: 'miete', label: 'Miete' },
  { value: 'eigentum', label: 'Wohneigentum' },
  { value: 'andere', label: 'Andere', disabled: true },
];

const radio = (name: string) => screen.getByRole('radio', { name });

describe('ChoicePillGroup', () => {
  it('renders a radiogroup with one radio per option', () => {
    render(<ChoicePillGroup label="Wohnform" options={options} />);
    expect(screen.getByRole('radiogroup', { name: 'Wohnform' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('selects on click of the pill (uncontrolled) and honours defaultValue', async () => {
    render(<ChoicePillGroup label="Wohnform" options={options} defaultValue="eigentum" />);
    expect(radio('Wohneigentum')).toBeChecked();
    await userEvent.click(radio('Miete'));
    expect(radio('Miete')).toBeChecked();
    expect(radio('Wohneigentum')).not.toBeChecked();
  });

  it('stays on the given value when controlled and reports changes', async () => {
    const onValueChange = vi.fn();
    render(
      <ChoicePillGroup
        label="Wohnform"
        options={options}
        value="eigentum"
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(radio('Miete'));
    expect(onValueChange).toHaveBeenCalledWith('miete');
    expect(radio('Wohneigentum')).toBeChecked();
  });

  it('moves and selects with the arrow keys, skipping disabled options', async () => {
    render(<ChoicePillGroup label="Wohnform" options={options} defaultValue="miete" />);
    await userEvent.tab();
    expect(radio('Miete')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(radio('Wohneigentum')).toBeChecked();
    await userEvent.keyboard('{ArrowRight}');
    expect(radio('Miete')).toBeChecked();
  });

  it('keeps the pill size when selected', async () => {
    render(<ChoicePillGroup label="Wohnform" options={options} />);
    const pill = radio('Miete').parentElement!;
    const before = pill.getBoundingClientRect();
    await userEvent.click(radio('Miete'));
    const after = pill.getBoundingClientRect();
    expect([after.width, after.height]).toEqual([before.width, before.height]);
    expect(after.height).toBe(44);
  });

  it('disables single options and the whole group', () => {
    const { rerender } = render(<ChoicePillGroup label="Wohnform" options={options} />);
    expect(radio('Andere')).toBeDisabled();
    expect(radio('Miete')).toBeEnabled();
    rerender(<ChoicePillGroup label="Wohnform" options={options} disabled />);
    screen.getAllByRole('radio').forEach((r) => expect(r).toBeDisabled());
  });

  it('wires the group error and required state', () => {
    render(
      <ChoicePillGroup label="Wohnform" options={options} errorText="Bitte wählen" required />,
    );
    const group = screen.getByRole('radiogroup', { name: 'Wohnform' });
    expect(group).toHaveAccessibleDescription('Bitte wählen');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(radio('Miete')).toBeInvalid();
    expect(radio('Miete')).toBeRequired();
  });

  it('forwards ref, className and native props to the group', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <ChoicePillGroup ref={ref} label="W" options={options} className="custom" data-testid="g" />,
    );
    expect(ref.current).toBe(screen.getByTestId('g'));
    expect(ref.current).toHaveClass('ckw-choice-pill-group', 'custom');
  });

  it('submits the selected value and returns to defaultValue on reset', async () => {
    render(
      <form data-testid="form">
        <ChoicePillGroup label="W" options={options} name="wohnform" defaultValue="miete" />
      </form>,
    );
    const form = screen.getByTestId('form') as HTMLFormElement;
    await userEvent.click(radio('Wohneigentum'));
    expect(new FormData(form).get('wohnform')).toBe('eigentum');
    form.reset();
    expect(new FormData(form).get('wohnform')).toBe('miete');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <ChoicePillGroup
        label="Wohnform"
        description="Wählen Sie eins"
        options={options}
        defaultValue="miete"
        errorText="Fehler"
        showInfo
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
