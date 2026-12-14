import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { InputField } from './InputField.js';

describe('InputField', () => {
  it('exposes a textbox named by its label', () => {
    render(<InputField label="E-Mail" />);
    expect(screen.getByRole('textbox', { name: 'E-Mail' })).toBeInTheDocument();
  });

  it('accepts typing when uncontrolled and honours defaultValue', async () => {
    render(<InputField label="Name" defaultValue="Anna" />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveValue('Anna');
    await userEvent.type(input, ' Muster');
    expect(input).toHaveValue('Anna Muster');
  });

  it('stays on the given value when controlled until the parent updates it', async () => {
    const onChange = vi.fn();
    render(<InputField label="Name" value="Anna" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    await userEvent.type(input, 'x');
    expect(onChange).toHaveBeenCalled();
    expect(input).toHaveValue('Anna');
  });

  it('works as a controlled input inside a stateful parent', async () => {
    function Parent() {
      const [value, setValue] = React.useState('');
      return <InputField label="Ort" value={value} onChange={(e) => setValue(e.target.value)} />;
    }
    render(<Parent />);
    const input = screen.getByRole('textbox', { name: 'Ort' });
    await userEvent.type(input, 'Luzern');
    expect(input).toHaveValue('Luzern');
  });

  it('cannot be edited or focused when disabled', async () => {
    render(<InputField label="Name" disabled defaultValue="a" />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toBeDisabled();
    await userEvent.click(input, { force: true });
    expect(input).not.toHaveFocus();
    await userEvent.tab();
    expect(input).not.toHaveFocus();
    await userEvent.type(input, 'b');
    expect(input).toHaveValue('a');
  });

  it('ships no placeholder or label text by default', () => {
    const { container } = render(<InputField aria-label="Suche" />);
    const input = screen.getByRole('textbox', { name: 'Suche' });
    expect(input).not.toHaveAttribute('placeholder');
    expect(container.querySelector('label')).toBeNull();
    expect(container).not.toHaveTextContent('Label');
  });

  it('uses a German default name for the info button', () => {
    render(<InputField label="IBAN" showInfo />);
    expect(screen.getByRole('button', { name: 'Weitere Informationen' })).toBeInTheDocument();
  });

  it('renders the description in a div so block content is valid', () => {
    render(<InputField label="Vertrag" description={<p>Absatz</p>} />);
    expect(screen.getByText('Absatz').parentElement?.tagName).toBe('DIV');
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Absatz');
  });

  it('shows a visible focus change in the error state', async () => {
    const { container } = render(<InputField label="E-Mail" errorText="Fehler" />);
    const inner = container.querySelector('.ckw-input-field__inner') as HTMLElement;
    const before = getComputedStyle(inner);
    expect(before.outlineColor).toBe('rgba(0, 0, 0, 0)');
    await userEvent.click(screen.getByRole('textbox'));
    // The outline colour has a 150 ms transition; poll until it ends on a visible colour.
    await expect.poll(() => getComputedStyle(inner).outlineColor).toMatch(/^rgb\(/);
  });

  it('shows the error text, marks the input invalid and links it via aria-describedby', () => {
    render(<InputField label="E-Mail" errorText="Ungültige E-Mail" />);
    const input = screen.getByRole('textbox', { name: 'E-Mail' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Ungültige E-Mail');
  });

  it('is not invalid without an error', () => {
    render(<InputField label="E-Mail" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('describes the input with the help text and merges a consumer aria-describedby', () => {
    render(
      <>
        <p id="extern">Extern</p>
        <InputField
          label="Vertrag"
          description="Steht auf der Rechnung"
          aria-describedby="extern"
        />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Vertrag' })).toHaveAccessibleDescription(
      'Extern Steht auf der Rechnung',
    );
  });

  it('includes prefix and suffix in the description', () => {
    render(<InputField label="Betrag" prefix="CHF" suffix="pro Jahr" />);
    expect(screen.getByRole('textbox', { name: 'Betrag' })).toHaveAccessibleDescription(
      'CHF pro Jahr',
    );
  });

  it('shows the optional hint', () => {
    render(<InputField label="Telefon" optional />);
    expect(screen.getByText('(optional)')).toBeInTheDocument();
  });

  it('renders an info button that calls onInfoClick and has a type of button', async () => {
    const onInfoClick = vi.fn();
    render(
      <InputField label="IBAN" showInfo onInfoClick={onInfoClick} infoLabel="Mehr zur IBAN" />,
    );
    const button = screen.getByRole('button', { name: 'Mehr zur IBAN' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onInfoClick).toHaveBeenCalledTimes(1);
  });

  it('uses a custom id for the label association', () => {
    render(<InputField label="Name" id="mein-feld" />);
    expect(screen.getByLabelText('Name')).toHaveAttribute('id', 'mein-feld');
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLInputElement>();
    const { container } = render(
      <InputField
        label="Name"
        ref={ref}
        className="mein-wrapper"
        name="name"
        maxLength={5}
        autoComplete="given-name"
        data-testid="feld"
      />,
    );
    expect(ref.current).toBe(screen.getByTestId('feld'));
    expect(ref.current).toHaveAttribute('name', 'name');
    expect(ref.current).toHaveAttribute('maxlength', '5');
    expect(ref.current).toHaveAttribute('autocomplete', 'given-name');
    expect(container.firstElementChild).toHaveClass('ckw-input-field', 'mein-wrapper');
  });

  it('forwards type and keeps required semantics', () => {
    render(<InputField label="E-Mail" type="email" required />);
    const input = screen.getByRole('textbox', { name: 'E-Mail' });
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toBeRequired();
  });

  it('submits its value with the form', async () => {
    const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      return Object.fromEntries(new FormData(e.currentTarget));
    });
    render(
      <form onSubmit={onSubmit}>
        <InputField label="Name" name="name" />
        <button type="submit">Senden</button>
      </form>,
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Anna');
    await userEvent.click(screen.getByRole('button', { name: 'Senden' }));
    expect(onSubmit).toHaveReturnedWith({ name: 'Anna' });
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <InputField
        label="E-Mail"
        description="Hilfetext"
        errorText="Fehler"
        showInfo
        optional
        prefix="CHF"
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
