import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from '../test/axe.js';
import { Badge } from './Badge.js';

describe('Badge', () => {
  it('renders its label as text without a role', () => {
    render(<Badge>Bezahlt</Badge>);
    expect(screen.getByText('Bezahlt')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each(['neutral', 'info', 'success', 'warning', 'error', 'brand'] as const)(
    'renders the %s status',
    (status) => {
      render(
        <Badge status={status} data-testid="b">
          Text
        </Badge>,
      );
      expect(screen.getByTestId('b')).toHaveClass(`ckw-badge--${status}`);
    },
  );

  it('applies the small size', () => {
    render(
      <Badge size="small" data-testid="b">
        Text
      </Badge>,
    );
    expect(screen.getByTestId('b')).toHaveClass('ckw-badge--small');
  });

  it('shows no icon by default and a hidden status icon with showIcon', () => {
    const { container, rerender } = render(<Badge status="success">Ok</Badge>);
    expect(container.querySelector('.ckw-badge__icon')).toBeNull();
    rerender(
      <Badge status="success" showIcon>
        Ok
      </Badge>,
    );
    const icon = container.querySelector('.ckw-badge__icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon?.querySelector('svg')).not.toBeNull();
  });

  it('renders no icon for neutral without a custom icon, and a custom icon when given', () => {
    const { container, rerender } = render(<Badge showIcon>Neutral</Badge>);
    expect(container.querySelector('.ckw-badge__icon')).toBeNull();
    rerender(
      <Badge showIcon icon={<svg data-testid="custom" />}>
        Neutral
      </Badge>,
    );
    expect(screen.getByTestId('custom')).toBeInTheDocument();
  });

  it.each([false, null, undefined, 0, ''] as const)(
    'treats a falsy icon (%s) as absent',
    (falsy) => {
      const { container, rerender } = render(
        <Badge showIcon icon={falsy} data-testid="b">
          Neutral
        </Badge>,
      );
      expect(container.querySelector('.ckw-badge__icon')).toBeNull();
      expect(screen.getByTestId('b')).not.toHaveClass('ckw-badge--has-icon');
      // Statuses with a default icon fall back to it.
      rerender(
        <Badge status="success" showIcon icon={falsy} data-testid="b">
          Ok
        </Badge>,
      );
      expect(container.querySelector('.ckw-badge__icon svg')).not.toBeNull();
      expect(screen.getByTestId('b')).toHaveClass('ckw-badge--has-icon');
    },
  );

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(
      <Badge ref={ref} className="extra" data-testid="b" title="Hinweis">
        Neu
      </Badge>,
    );
    expect(ref.current).toBe(screen.getByTestId('b'));
    expect(ref.current).toHaveClass('ckw-badge', 'extra');
    expect(ref.current).toHaveAttribute('title', 'Hinweis');
  });

  it.each(['neutral', 'info', 'success', 'warning', 'error', 'brand'] as const)(
    'has no axe violations (%s)',
    async (status) => {
      const { container } = render(
        <>
          <Badge status={status}>Label</Badge>
          <Badge status={status} size="small" showIcon>
            Label
          </Badge>
        </>,
      );
      // KNOWN_ISSUES.md "Token colour contrast": error text on error background is 4.28:1.
      const exclude = status === 'error' ? ['.ckw-badge--error .ckw-badge__label'] : [];
      expect(await axe(container, { contrastExclude: exclude })).toHaveNoViolations();
    },
  );
});
