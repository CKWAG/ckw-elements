import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Textarea } from './Textarea.js';

describe('Textarea', () => {
  it('is a textarea named by its label', () => {
    render(<Textarea label="Bemerkungen" />);
    expect(screen.getByRole('textbox', { name: 'Bemerkungen' }).tagName).toBe('TEXTAREA');
  });

  it('accepts several lines when uncontrolled', async () => {
    render(<Textarea label="Text" defaultValue="a" />);
    const field = screen.getByRole('textbox');
    await userEvent.tab(); // focus without clicking, the caret goes to the end below
    (field as HTMLTextAreaElement).setSelectionRange(1, 1);
    await userEvent.keyboard('{Enter}b');
    expect(field).toHaveValue('a\nb');
  });

  it('stays on the given value when controlled until the parent updates it', async () => {
    const onChange = vi.fn();
    render(<Textarea label="Text" value="a" onChange={onChange} showCounter />);
    const field = screen.getByRole('textbox');
    await userEvent.type(field, 'x');
    expect(onChange).toHaveBeenCalled();
    expect(field).toHaveValue('a');
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('counts characters against maxLength and resets with the form', async () => {
    render(
      <form>
        <Textarea label="Text" showCounter maxLength={5} defaultValue="ab" />
        <button type="reset">Zurücksetzen</button>
      </form>,
    );
    const field = screen.getByRole('textbox');
    expect(screen.getByText('2 / 5')).toBeInTheDocument();
    await userEvent.tab();
    (field as HTMLTextAreaElement).setSelectionRange(2, 2);
    await userEvent.keyboard('cdefg');
    expect(field).toHaveValue('abcde');
    expect(screen.getByText('5 / 5')).toBeInTheDocument();
    expect(field).toHaveAccessibleDescription('5 von 5 Zeichen');
    await userEvent.click(screen.getByRole('button', { name: 'Zurücksetzen' }));
    expect(await screen.findByText('2 / 5')).toBeInTheDocument();
  });

  it('grows with its content', async () => {
    render(<Textarea label="Text" />);
    const field = screen.getByRole('textbox');
    const before = field.getBoundingClientRect().height;
    await userEvent.type(field, '1{Enter}2{Enter}3{Enter}4{Enter}5{Enter}6');
    expect(field.getBoundingClientRect().height).toBeGreaterThan(before);
  });

  it('links help and error text and marks the field invalid', () => {
    render(<Textarea label="Text" description="Hilfe" errorText="Fehler" />);
    const field = screen.getByRole('textbox');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Hilfe Fehler');
  });

  it('cannot be edited when disabled', async () => {
    render(<Textarea label="Text" disabled defaultValue="a" />);
    const field = screen.getByRole('textbox');
    await userEvent.tab();
    expect(field).not.toHaveFocus();
    expect(field).toBeDisabled();
  });

  it('calls onInfoClick from a non-submitting button', async () => {
    const onInfoClick = vi.fn();
    render(<Textarea label="Text" showInfo onInfoClick={onInfoClick} />);
    const button = screen.getByRole('button', { name: 'Weitere Informationen' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onInfoClick).toHaveBeenCalledTimes(1);
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    const { container } = render(
      <Textarea label="Text" ref={ref} className="extra" name="note" required />,
    );
    expect(ref.current).toBe(screen.getByRole('textbox'));
    expect(ref.current).toHaveAttribute('name', 'note');
    expect(ref.current).toBeRequired();
    expect(container.firstElementChild).toHaveClass('ckw-textarea', 'extra');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Textarea
        label="Bemerkungen"
        description="Hilfetext"
        errorText="Fehler"
        optional
        showInfo
        showCounter
        maxLength={500}
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
