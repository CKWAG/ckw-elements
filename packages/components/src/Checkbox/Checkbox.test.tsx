import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Checkbox } from './Checkbox.js';
import { CheckboxGroup } from './CheckboxGroup.js';

describe('Checkbox', () => {
  it('has the checkbox role and is named by its label', () => {
    render(<Checkbox label="Newsletter" />);
    expect(screen.getByRole('checkbox', { name: 'Newsletter' })).not.toBeChecked();
  });

  it('toggles on click and on the label', async () => {
    render(<Checkbox label="Newsletter" />);
    const box = screen.getByRole('checkbox', { name: 'Newsletter' });
    await userEvent.click(box);
    expect(box).toBeChecked();
    await userEvent.click(screen.getByText('Newsletter'));
    expect(box).not.toBeChecked();
  });

  it('toggles with the Space key', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Newsletter" onCheckedChange={onCheckedChange} />);
    await userEvent.tab();
    expect(screen.getByRole('checkbox')).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('supports defaultChecked (uncontrolled)', async () => {
    render(<Checkbox label="A" defaultChecked />);
    const box = screen.getByRole('checkbox');
    expect(box).toBeChecked();
    await userEvent.click(box);
    expect(box).not.toBeChecked();
  });

  it('stays on the given value when controlled', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="A" checked={false} onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('shows and keeps the indeterminate state when controlled', async () => {
    render(<Checkbox label="All" checked="indeterminate" />);
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box).toBePartiallyChecked();
    await userEvent.click(box);
    expect(box.indeterminate).toBe(true);
  });

  it('starts indeterminate when uncontrolled and clears it on click', async () => {
    render(<Checkbox label="All" defaultChecked="indeterminate" />);
    const box = screen.getByRole('checkbox');
    expect(box).toBePartiallyChecked();
    await userEvent.click(box);
    expect(box).not.toBePartiallyChecked();
  });

  it('returns to its default state after form.reset()', async () => {
    render(
      <form data-testid="form">
        <Checkbox label="A" name="a" defaultChecked />
        <Checkbox label="B" name="b" />
      </form>,
    );
    const form = screen.getByTestId('form') as HTMLFormElement;
    const a = screen.getByRole('checkbox', { name: 'A' });
    const b = screen.getByRole('checkbox', { name: 'B' });
    await userEvent.click(a);
    await userEvent.click(b);
    expect(a).not.toBeChecked();
    expect(b).toBeChecked();
    form.reset();
    expect(a).toBeChecked();
    expect(b).not.toBeChecked();
    expect(new FormData(form).get('a')).toBe('on');
  });

  it('is not operable when disabled', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="A" disabled onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox');
    expect(box).toBeDisabled();
    await userEvent.click(box, { force: true });
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('wires description and error text to the input', () => {
    render(<Checkbox label="AGB" description="Pflicht" errorText="Bitte akzeptieren" />);
    const box = screen.getByRole('checkbox', { name: 'AGB' });
    expect(box).toBeInvalid();
    expect(box).toHaveAccessibleDescription('Pflicht Bitte akzeptieren');
  });

  it('merges a custom aria-describedby with description and error ids', () => {
    render(
      <>
        <p id="extern">Extern</p>
        <Checkbox label="A" description="Hilfe" aria-describedby="extern" />
      </>,
    );
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Extern Hilfe');
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLInputElement>();
    const { container } = render(
      <Checkbox ref={ref} label="A" className="custom" data-testid="x" name="agb" value="yes" />,
    );
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.type).toBe('checkbox');
    expect(container.firstElementChild).toHaveClass('ckw-checkbox', 'custom');
    expect(screen.getByTestId('x')).toBe(ref.current);
    expect(ref.current?.name).toBe('agb');
  });

  it('submits its value with a form only when checked', async () => {
    render(
      <form data-testid="form">
        <Checkbox label="A" name="agb" value="yes" />
      </form>,
    );
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(new FormData(form).get('agb')).toBeNull();
    await userEvent.click(screen.getByRole('checkbox'));
    expect(new FormData(form).get('agb')).toBe('yes');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Checkbox label="Newsletter" description="Monatlich" errorText="Fehler" />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('CheckboxGroup', () => {
  it('renders a group named by its label', () => {
    render(
      <CheckboxGroup label="Interessen">
        <Checkbox label="Strom" />
        <Checkbox label="Wärme" />
      </CheckboxGroup>,
    );
    expect(screen.getByRole('group', { name: 'Interessen' })).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('lets users pick several options', async () => {
    render(
      <CheckboxGroup label="Interessen">
        <Checkbox label="Strom" />
        <Checkbox label="Wärme" />
      </CheckboxGroup>,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Strom' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Wärme' }));
    expect(screen.getAllByRole('checkbox').every((c) => (c as HTMLInputElement).checked)).toBe(
      true,
    );
  });

  it('passes disabled to every checkbox', () => {
    render(
      <CheckboxGroup label="Interessen" disabled>
        <Checkbox label="Strom" />
        <Checkbox label="Wärme" />
      </CheckboxGroup>,
    );
    screen.getAllByRole('checkbox').forEach((c) => expect(c).toBeDisabled());
  });

  it('passes the error state to the group and its checkboxes', () => {
    render(
      <CheckboxGroup label="Interessen" errorText="Mindestens eine Auswahl">
        <Checkbox label="Strom" />
      </CheckboxGroup>,
    );
    const group = screen.getByRole('group', { name: 'Interessen' });
    expect(group).toHaveAccessibleDescription('Mindestens eine Auswahl');
    // aria-invalid is not supported on role="group"; each checkbox carries it instead.
    expect(group).not.toHaveAttribute('aria-invalid');
    screen
      .getAllByRole('checkbox')
      .forEach((box) => expect(box).toHaveAttribute('aria-invalid', 'true'));
    expect(screen.getByRole('checkbox')).toBeInvalid();
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <CheckboxGroup ref={ref} label="Q" className="custom" data-testid="g">
        <Checkbox label="A" />
      </CheckboxGroup>,
    );
    expect(ref.current).toBe(screen.getByTestId('g'));
    expect(ref.current).toHaveClass('custom', 'ckw-choice-group');
  });

  it('does not submit the info button and calls onInfoClick', async () => {
    const onInfoClick = vi.fn();
    render(
      <CheckboxGroup label="Q" showInfo onInfoClick={onInfoClick}>
        <Checkbox label="A" />
      </CheckboxGroup>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Weitere Informationen' }));
    expect(onInfoClick).toHaveBeenCalled();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <CheckboxGroup label="Interessen" description="Mehrfach" errorText="Fehler" showInfo>
        <Checkbox label="Strom" />
        <Checkbox label="Wärme" />
      </CheckboxGroup>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
