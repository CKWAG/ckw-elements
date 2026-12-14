import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { PasswordInput } from './PasswordInput.js';

const getInput = () => screen.getByLabelText('Passwort', { selector: 'input' });

describe('PasswordInput', () => {
  it('hides the password by default', () => {
    render(<PasswordInput label="Passwort" />);
    expect(getInput()).toHaveAttribute('type', 'password');
  });

  it('toggles visibility with the button when uncontrolled', async () => {
    render(<PasswordInput label="Passwort" />);
    const toggle = screen.getByRole('button');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(getInput()).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(toggle);
    expect(getInput()).toHaveAttribute('type', 'password');
  });

  it('names the toggle "Passwort anzeigen" and reports the state with aria-pressed', async () => {
    render(<PasswordInput label="Passwort" />);
    const toggle = screen.getByRole('button', { name: 'Passwort anzeigen' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Passwort anzeigen' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('ships no placeholder by default', () => {
    render(<PasswordInput label="Passwort" />);
    expect(getInput()).not.toHaveAttribute('placeholder');
  });

  it('turns off spellcheck, autocapitalize and autocorrect, overridable by props', () => {
    const { rerender } = render(<PasswordInput label="Passwort" />);
    expect(getInput()).toHaveAttribute('spellcheck', 'false');
    expect(getInput()).toHaveAttribute('autocapitalize', 'off');
    expect(getInput()).toHaveAttribute('autocorrect', 'off');
    rerender(<PasswordInput label="Passwort" spellCheck autoCapitalize="on" />);
    expect(getInput()).toHaveAttribute('spellcheck', 'true');
    expect(getInput()).toHaveAttribute('autocapitalize', 'on');
  });

  it('honours defaultVisible', () => {
    render(<PasswordInput label="Passwort" defaultVisible />);
    expect(getInput()).toHaveAttribute('type', 'text');
  });

  it('can be toggled with the keyboard and the toggle is a type=button', async () => {
    render(<PasswordInput label="Passwort" />);
    const toggle = screen.getByRole('button');
    expect(toggle).toHaveAttribute('type', 'button');
    await userEvent.tab(); // input
    await userEvent.tab(); // toggle
    expect(toggle).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(getInput()).toHaveAttribute('type', 'text');
    await userEvent.keyboard(' ');
    expect(getInput()).toHaveAttribute('type', 'password');
  });

  it('stays on the given visibility when controlled and reports change requests', async () => {
    const onVisibilityChange = vi.fn();
    render(
      <PasswordInput label="Passwort" visible={false} onVisibilityChange={onVisibilityChange} />,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onVisibilityChange).toHaveBeenCalledWith(true);
    expect(getInput()).toHaveAttribute('type', 'password');
  });

  it('wires the toggle to the input via aria-controls', () => {
    render(<PasswordInput label="Passwort" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-controls', getInput().id);
  });

  it('uses a custom id for input and aria-controls', () => {
    render(<PasswordInput label="Passwort" id="pw" />);
    expect(getInput()).toHaveAttribute('id', 'pw');
    expect(screen.getByRole('button')).toHaveAttribute('aria-controls', 'pw');
  });

  it('allows customising the toggle button name and props', () => {
    render(
      <PasswordInput
        label="Passwort"
        visibilityToggleButtonProps={{ 'aria-label': 'Anzeigen', className: 'extra' }}
      />,
    );
    const toggle = screen.getByRole('button', { name: 'Anzeigen' });
    expect(toggle).toHaveClass('ckw-password-input__toggle', 'extra');
  });

  it('disables input and toggle', () => {
    render(<PasswordInput label="Passwort" disabled />);
    expect(getInput()).toBeDisabled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows the error state with aria-invalid and description', () => {
    render(<PasswordInput label="Passwort" errorText="Zu kurz" />);
    expect(getInput()).toHaveAttribute('aria-invalid', 'true');
    expect(getInput()).toHaveAccessibleDescription('Zu kurz');
  });

  it('accepts typing and forwards ref, className and native props', async () => {
    const ref = React.createRef<HTMLInputElement>();
    const { container } = render(
      <PasswordInput
        label="Passwort"
        ref={ref}
        className="wrapper"
        name="pw"
        autoComplete="current-password"
      />,
    );
    await userEvent.type(getInput(), 'geheim');
    expect(ref.current).toBe(getInput());
    expect(ref.current).toHaveValue('geheim');
    expect(ref.current).toHaveAttribute('autocomplete', 'current-password');
    expect(container.firstElementChild).toHaveClass('ckw-password-input', 'wrapper');
  });

  it('keeps focus in the input when the toggle is clicked with the pointer', async () => {
    render(<PasswordInput label="Passwort" />);
    await userEvent.click(getInput());
    await userEvent.click(screen.getByRole('button'));
    expect(getInput()).toHaveFocus();
  });

  it('submits its value with the form', async () => {
    const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      return Object.fromEntries(new FormData(e.currentTarget));
    });
    render(
      <form onSubmit={onSubmit}>
        <PasswordInput label="Passwort" name="pw" />
        <button type="submit">Senden</button>
      </form>,
    );
    await userEvent.type(getInput(), 'geheim');
    await userEvent.click(screen.getByRole('button', { name: 'Senden' }));
    expect(onSubmit).toHaveReturnedWith({ pw: 'geheim' });
  });

  it('has no axe violations', async () => {
    const { container } = render(<PasswordInput label="Passwort" description="Mind. 8 Zeichen" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
