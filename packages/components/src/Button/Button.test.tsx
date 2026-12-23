import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Button } from './Button.js';

describe('Button', () => {
  it('renders a button with its label and type="button" by default', () => {
    render(<Button>Speichern</Button>);
    const button = screen.getByRole('button', { name: 'Speichern' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('applies variant and size classes', () => {
    render(
      <Button variant="secondary" size="small">
        Abbrechen
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Abbrechen' });
    expect(button).toHaveClass('ckw-button--secondary', 'ckw-button--small');
  });

  it('xsmall is 32px high and only as wide as its content', () => {
    render(<Button size="xsmall">Los</Button>);
    const button = screen.getByRole('button', { name: 'Los' });
    expect(button).toHaveClass('ckw-button--xsmall');
    expect(button.getBoundingClientRect().height).toBe(32);
    expect(button.getBoundingClientRect().width).toBeLessThan(120);
  });

  it('calls onClick on click and on Enter and Space', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Los</Button>);
    await user.click(screen.getByRole('button'));
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Los
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await userEvent.click(button, { force: true });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading: stays focusable, is busy and ignores clicks', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button loading onClick={onClick}>
        Senden
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Senden' });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.tab();
    expect(button).toHaveFocus();
    // pointer-events are off while loading; keyboard activation must be blocked as well
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading keeps the Default look from Figma, only disabled fades', () => {
    render(
      <>
        <Button loading>Laden</Button>
        <Button disabled>Gesperrt</Button>
      </>,
    );
    expect(getComputedStyle(screen.getByRole('button', { name: 'Laden' })).opacity).toBe('1');
    expect(getComputedStyle(screen.getByRole('button', { name: 'Gesperrt' })).opacity).toBe('0.4');
  });

  it('renders icons next to the label', () => {
    render(
      <Button leadingIcon={<svg data-testid="lead" />} trailingIcon={<svg data-testid="trail" />}>
        Weiter
      </Button>,
    );
    expect(screen.getByTestId('lead')).toBeInTheDocument();
    expect(screen.getByTestId('trail')).toBeInTheDocument();
  });

  it('renders a link when href is set', () => {
    render(<Button href="/rechnung">Zur Rechnung</Button>);
    const link = screen.getByRole('link', { name: 'Zur Rechnung' });
    expect(link).toHaveAttribute('href', '/rechnung');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('adds rel="noopener noreferrer" for target="_blank" links', () => {
    render(
      <Button href="https://example.com" target="_blank">
        Extern
      </Button>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('disabled link has no href, is not tabbable and ignores clicks', async () => {
    const onClick = vi.fn();
    render(
      <Button href="/x" disabled onClick={onClick}>
        Gesperrt
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Gesperrt' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    await userEvent.click(link, { force: true });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} className="extra" data-testid="b" aria-label="Menü" name="menu">
        X
      </Button>,
    );
    const button = screen.getByTestId('b');
    expect(ref.current).toBe(button);
    expect(button).toHaveClass('ckw-button', 'extra');
    expect(button).toHaveAttribute('name', 'menu');
    expect(screen.getByRole('button', { name: 'Menü' })).toBe(button);
  });

  it('forwards ref to the anchor in link mode', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <Button ref={ref} href="/a">
        A
      </Button>,
    );
    expect(ref.current).toBe(screen.getByRole('link'));
  });

  it('link mode while loading keeps href, blocks the click and leaves the tab order', async () => {
    const onClick = vi.fn();
    render(
      <>
        <Button href="#ziel" loading onClick={onClick}>
          Weiter
        </Button>
        <button type="button">Danach</button>
      </>,
    );
    const link = screen.getByRole('link', { name: 'Weiter' });
    expect(link).toHaveAttribute('href', '#ziel');
    expect(link).toHaveAttribute('aria-busy', 'true');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
    expect(window.location.hash).not.toBe('#ziel');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Danach' })).toHaveFocus();
  });

  it('destructive: class, click and disabled look', async () => {
    const onClick = vi.fn();
    render(
      <>
        <Button variant="destructive" onClick={onClick}>
          Löschen
        </Button>
        <Button variant="destructive" disabled>
          Gesperrt
        </Button>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Löschen' });
    expect(button).toHaveClass('ckw-button--destructive');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(getComputedStyle(screen.getByRole('button', { name: 'Gesperrt' })).opacity).toBe('0.4');
  });

  it('destructive has no axe violations, colour contrast included', async () => {
    const { container } = render(
      <>
        <Button variant="destructive">Löschen</Button>
        <Button variant="destructive" size="xsmall">
          Entfernen
        </Button>
        <Button variant="destructive" loading>
          Wird gelöscht
        </Button>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('destructive keeps AA contrast on hover', async () => {
    const { container } = render(<Button variant="destructive">Löschen</Button>);
    const button = screen.getByRole('button');
    await userEvent.hover(button);
    await Promise.all(button.getAnimations().map((a) => a.finished));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Button>Normal</Button>
        <Button loading>Laden</Button>
        <Button disabled>Aus</Button>
        <Button href="/a">Link</Button>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
