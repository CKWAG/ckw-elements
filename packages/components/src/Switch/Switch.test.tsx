import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Switch } from './Switch.js';

describe('Switch', () => {
  it('has the switch role and takes its name from a label', () => {
    render(
      <>
        <label htmlFor="news">Newsletter</label>
        <Switch id="news" />
      </>,
    );
    expect(screen.getByRole('switch', { name: 'Newsletter' })).not.toBeChecked();
  });

  it('toggles on click and with Space', async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="A" onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole('switch');
    await userEvent.click(control);
    expect(control).toBeChecked();
    await userEvent.keyboard(' ');
    expect(control).not.toBeChecked();
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('stays on the given value when controlled', async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="A" checked={false} onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole('switch'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('does not toggle when disabled', () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="A" disabled onCheckedChange={onCheckedChange} />);
    screen.getByRole('switch').click();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('forwards ref and native props, and puts className on the wrapper', () => {
    const ref = React.createRef<HTMLInputElement>();
    const { container } = render(
      <Switch ref={ref} aria-label="A" name="analytics" value="yes" className="extra" />,
    );
    expect(ref.current).toBe(screen.getByRole('switch'));
    expect(ref.current).toHaveAttribute('name', 'analytics');
    expect(container.firstElementChild).toHaveClass('ckw-switch', 'extra');
  });

  it('has a touch target of 44px', () => {
    render(<Switch aria-label="A" />);
    const box = screen.getByRole('switch').getBoundingClientRect();
    expect(box.width).toBe(44);
    expect(box.height).toBe(44);
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Switch aria-label="Off" />
        <Switch aria-label="On" defaultChecked />
        <Switch aria-label="Disabled" disabled />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
