import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Stepper } from './Stepper.js';

const steps = [
  { label: 'Angaben' },
  { label: 'Wohnsituation' },
  { label: 'Kontakt' },
  { label: 'Kontrolle' },
];

const items = () => screen.getAllByRole('listitem');

describe('Stepper', () => {
  it('renders a named navigation with the current step marked', () => {
    render(<Stepper steps={steps} currentStep={2} breakpoint="desktop" />);
    expect(screen.getByRole('navigation', { name: 'Fortschritt' })).toBeInTheDocument();
    expect(items()).toHaveLength(4);
    expect(items()[1]).toHaveAttribute('aria-current', 'step');
    expect(items()[0]).not.toHaveAttribute('aria-current');
    expect(items()[0]).toHaveTextContent('Angaben, erledigt');
  });

  it('is display only without onStepClick', () => {
    render(<Stepper steps={steps} currentStep={3} breakpoint="desktop" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('makes only completed steps clickable, with mouse and keyboard', async () => {
    const onStepClick = vi.fn();
    render(
      <Stepper steps={steps} currentStep={3} breakpoint="desktop" onStepClick={onStepClick} />,
    );
    expect(screen.getAllByRole('button')).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: /Angaben/ }));
    expect(onStepClick).toHaveBeenLastCalledWith(1);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /Wohnsituation/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onStepClick).toHaveBeenLastCalledWith(2);
    await userEvent.keyboard(' ');
    expect(onStepClick).toHaveBeenCalledTimes(3);
  });

  it('keeps later completed steps clickable after going back', async () => {
    const onStepClick = vi.fn();
    render(
      <Stepper
        steps={steps.map((step, index) => ({ ...step, completed: index < 3 }))}
        currentStep={2}
        breakpoint="desktop"
        onStepClick={onStepClick}
      />,
    );
    expect(screen.getAllByRole('button')).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: /Kontakt/ }));
    expect(onStepClick).toHaveBeenCalledWith(3);
  });

  it('lets an earlier step stay open with completed={false}', () => {
    render(
      <Stepper
        steps={[{ label: 'Angaben', completed: false }, ...steps.slice(1)]}
        currentStep={2}
        breakpoint="desktop"
        onStepClick={() => {}}
      />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('marks every step completed when the flow is finished', () => {
    render(<Stepper steps={steps} currentStep={5} breakpoint="desktop" onStepClick={() => {}} />);
    expect(screen.getAllByRole('button')).toHaveLength(4);
  });

  it('shows counter and title in the mobile layout without focusable steps', () => {
    render(<Stepper steps={steps} currentStep={3} breakpoint="mobile" onStepClick={() => {}} />);
    expect(screen.getByText('Schritt 3 von 4')).toBeVisible();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it.each([
    [390, 'none', 'flex'],
    [1024, 'flex', 'none'],
  ])('follows the viewport with breakpoint auto (%ipx)', async (width, list, mobile) => {
    const { innerWidth, innerHeight } = window;
    await page.viewport(width, innerHeight);
    try {
      const { container } = render(<Stepper steps={steps} currentStep={1} />);
      const display = (selector: string) =>
        getComputedStyle(container.querySelector(selector)!).display;
      expect(display('.ckw-stepper__list')).toBe(list);
      expect(display('.ckw-stepper__mobile')).toBe(mobile);
    } finally {
      await page.viewport(innerWidth, innerHeight);
    }
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Stepper
        ref={ref}
        steps={steps}
        currentStep={1}
        className="custom"
        data-testid="root"
        aria-label="Umzug"
      />,
    );
    expect(ref.current).toBe(screen.getByTestId('root'));
    expect(ref.current).toHaveClass('ckw-stepper', 'custom');
    expect(ref.current).toHaveAccessibleName('Umzug');
  });

  it.each(['desktop', 'mobile'] as const)('has no axe violations (%s)', async (breakpoint) => {
    const { container } = render(
      <Stepper steps={steps} currentStep={3} breakpoint={breakpoint} onStepClick={() => {}} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
