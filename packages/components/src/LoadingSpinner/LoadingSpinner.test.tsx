/// <reference types="@vitest/browser-playwright" />
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { cdp } from 'vitest/browser';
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

  it('uses a consumer aria-label as the name when label is not set', () => {
    render(<LoadingSpinner aria-label="Rechnungen werden geladen" />);
    const spinner = screen.getByRole('status', { name: 'Rechnungen werden geladen' });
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

  it('orbits the brand dots around the spinner centre', () => {
    const { container } = render(<LoadingSpinner size={140} />);
    const svg = container.querySelector('svg')!;
    const orbit = container.querySelector('.ckw-loading-spinner__orbit--1')!;
    const dot = orbit.querySelector('.ckw-loading-spinner__dot')!;
    const animations = document.getAnimations();
    animations.forEach((animation) => animation.pause());
    const orbitAnimation = animations.find(
      (animation) => (animation.effect as KeyframeEffect).target === orbit,
    )!;
    const duration = Number(orbitAnimation.effect!.getComputedTiming().duration);

    /** Dot centre relative to the SVG centre, in px, at a given point of the orbit. */
    const dotAt = (fraction: number) => {
      animations.forEach((animation) => {
        animation.currentTime = fraction * duration;
      });
      const box = svg.getBoundingClientRect();
      const d = dot.getBoundingClientRect();
      return {
        x: d.x + d.width / 2 - (box.x + box.width / 2),
        y: d.y + d.height / 2 - (box.y + box.height / 2),
      };
    };

    // viewBox is 70 wide at 140 px: 2 px per unit; orbit radius 20 units = 40 px.
    // The orbit has a 0s delay, so time 0 is angle 0 (right of centre) and a quarter turn later
    // the dot is below the centre (SVG y grows downwards).
    const start = dotAt(0);
    expect(start.x).toBeCloseTo(40, 0);
    expect(start.y).toBeCloseTo(0, 0);
    const quarter = dotAt(0.25);
    expect(quarter.x).toBeCloseTo(0, 0);
    expect(quarter.y).toBeCloseTo(40, 0);
  });

  describe('forced colors', () => {
    afterEach(async () => {
      await cdp().send('Emulation.setEmulatedMedia', { features: [] });
    });

    it('the inline spinner follows the text colour (currentColor)', async () => {
      await cdp().send('Emulation.setEmulatedMedia', {
        features: [{ name: 'forced-colors', value: 'active' }],
      });
      expect(matchMedia('(forced-colors: active)').matches).toBe(true);
      const { container } = render(
        <a href="#x">
          <LoadingSpinner variant="inline" />
        </a>,
      );
      const svg = container.querySelector('svg')!;
      const path = container.querySelector('path')!;
      // Links get LinkText in forced colours, which differs from CanvasText.
      expect(getComputedStyle(path).fill).toBe(getComputedStyle(svg).color);
    });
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
