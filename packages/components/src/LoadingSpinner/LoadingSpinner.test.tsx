import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from '../test/axe.js';
import { LoadingSpinner } from './LoadingSpinner.js';

describe('LoadingSpinner', () => {
  it('is decorative and hidden from assistive technology by default', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('exposes an accessible name when label is set', () => {
    render(<LoadingSpinner label="Daten werden geladen" />);
    const spinner = screen.getByRole('status', { name: 'Daten werden geladen' });
    expect(spinner).not.toHaveAttribute('aria-hidden');
  });

  it('renders the brand variant with default size 20', () => {
    const { container } = render(<LoadingSpinner />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('ckw-loading-spinner--brand');
    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveAttribute('height', '20');
  });

  it('renders the inline variant with default size 24 and a custom size', () => {
    const { container, rerender } = render(<LoadingSpinner variant="inline" />);
    expect(container.querySelector('svg')).toHaveClass('ckw-loading-spinner--inline');
    expect(container.querySelector('svg')).toHaveAttribute('width', '24');
    rerender(<LoadingSpinner variant="inline" size={16} />);
    expect(container.querySelector('svg')).toHaveAttribute('width', '16');
  });

  it('gives each brand spinner a unique filter id', () => {
    const { container } = render(
      <>
        <LoadingSpinner />
        <LoadingSpinner />
      </>,
    );
    const ids = Array.from(container.querySelectorAll('filter')).map((f) => f.id);
    expect(new Set(ids).size).toBe(2);
  });

  it.each(['brand', 'inline'] as const)(
    'forwards ref, className and native props (%s)',
    (variant) => {
      const ref = React.createRef<SVGSVGElement>();
      render(
        <LoadingSpinner
          ref={ref}
          variant={variant}
          className="extra"
          data-testid="s"
          label="Lädt"
        />,
      );
      expect(ref.current).toBe(screen.getByTestId('s'));
      expect(ref.current).toHaveClass('extra');
    },
  );

  it('animates the brand dots with CSS (no SMIL)', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.querySelector('animate, animateTransform')).toBeNull();
    const orbit = container.querySelector('.ckw-loading-spinner__orbit')!;
    const dot = container.querySelector('.ckw-loading-spinner__dot')!;
    expect(getComputedStyle(orbit).animationName).toBe('ckw-loading-spinner-rotate');
    expect(getComputedStyle(dot).animationName).toBe('ckw-loading-spinner-pulse');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <LoadingSpinner />
        <LoadingSpinner variant="inline" label="Lädt" />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
