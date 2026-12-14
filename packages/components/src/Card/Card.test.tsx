import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from '../test/axe.js';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card.js';

describe('Card', () => {
  it('renders a static container with its content', () => {
    render(
      <Card data-testid="card">
        <CardHeader>
          <CardTitle>Rechnung</CardTitle>
          <CardDescription>Oktober 2026</CardDescription>
        </CardHeader>
        <CardContent>Inhalt</CardContent>
        <CardFooter>Fuss</CardFooter>
      </Card>,
    );
    expect(screen.getByTestId('card').tagName).toBe('DIV');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Oktober 2026')).toBeInTheDocument();
    expect(screen.getByText('Inhalt')).toBeInTheDocument();
    expect(screen.getByText('Fuss')).toBeInTheDocument();
  });

  it('CardTitle is an h3 by default and respects `as`', () => {
    render(
      <Card>
        <CardTitle>Standard</CardTitle>
        <CardTitle as="h2">Gross</CardTitle>
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Standard' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Gross' })).toBeInTheDocument();
  });

  it('CardTitle ref accepts any HTMLElement, because `as` can be p or div', () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Card>
        <CardTitle as="div" ref={ref}>
          Titel
        </CardTitle>
      </Card>,
    );
    expect(ref.current?.tagName).toBe('DIV');
  });

  it('applies the padding modifier', () => {
    render(
      <Card padding="large" data-testid="card">
        x
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('ckw-card--padding-large');
  });

  it('becomes one link with href', () => {
    render(
      <Card href="/rechnungen">
        <CardHeader>
          <CardTitle>Rechnungen</CardTitle>
        </CardHeader>
      </Card>,
    );
    const link = screen.getByRole('link', { name: 'Rechnungen' });
    expect(link).toHaveAttribute('href', '/rechnungen');
    expect(link).toHaveClass('ckw-card--interactive');
  });

  it('shows the decorative chevron only in interactive cards, unless showChevron is false', () => {
    const { container, rerender } = render(
      <Card href="/a">
        <CardHeader>
          <CardTitle>A</CardTitle>
        </CardHeader>
      </Card>,
    );
    expect(container.querySelector('.ckw-card__chevron')).toHaveAttribute('aria-hidden', 'true');
    rerender(
      <Card href="/a" showChevron={false}>
        <CardHeader>
          <CardTitle>A</CardTitle>
        </CardHeader>
      </Card>,
    );
    expect(container.querySelector('.ckw-card__chevron')).toBeNull();
    rerender(
      <Card>
        <CardHeader>
          <CardTitle>A</CardTitle>
        </CardHeader>
      </Card>,
    );
    expect(container.querySelector('.ckw-card__chevron')).toBeNull();
  });

  it('hides the header icon from assistive technology', () => {
    const { container } = render(
      <Card>
        <CardHeader icon={<svg data-testid="icon" />}>
          <CardTitle>T</CardTitle>
        </CardHeader>
      </Card>,
    );
    expect(container.querySelector('.ckw-card__icon')).toHaveAttribute('aria-hidden', 'true');
  });

  it('adds rel="noopener noreferrer" for target="_blank"', () => {
    render(
      <Card href="https://example.com" target="_blank">
        Extern
      </Card>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('forwards refs, className and native props on all parts', () => {
    const card = React.createRef<HTMLDivElement>();
    const header = React.createRef<HTMLDivElement>();
    const title = React.createRef<HTMLHeadingElement>();
    const desc = React.createRef<HTMLParagraphElement>();
    const content = React.createRef<HTMLDivElement>();
    const footer = React.createRef<HTMLDivElement>();
    render(
      <Card ref={card} className="c" data-testid="card" aria-label="Karte">
        <CardHeader ref={header} className="h">
          <CardTitle ref={title} className="t">
            T
          </CardTitle>
          <CardDescription ref={desc} className="d">
            D
          </CardDescription>
        </CardHeader>
        <CardContent ref={content} className="co">
          C
        </CardContent>
        <CardFooter ref={footer} className="f">
          F
        </CardFooter>
      </Card>,
    );
    expect(card.current).toBe(screen.getByTestId('card'));
    expect(card.current).toHaveClass('ckw-card', 'c');
    expect(card.current).toHaveAttribute('aria-label', 'Karte');
    expect(header.current).toHaveClass('ckw-card__header', 'h');
    expect(title.current).toHaveClass('ckw-card__title', 't');
    expect(desc.current).toHaveClass('ckw-card__description', 'd');
    expect(content.current).toHaveClass('ckw-card__content', 'co');
    expect(footer.current).toHaveClass('ckw-card__footer', 'f');
  });

  it('forwards the ref to the anchor in link mode', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <Card ref={ref} href="/a">
        A
      </Card>,
    );
    expect(ref.current).toBe(screen.getByRole('link'));
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <main>
        <Card>
          <CardHeader>
            <CardTitle as="h2">Statisch</CardTitle>
          </CardHeader>
          <CardContent>Inhalt</CardContent>
        </Card>
        <Card href="/a">
          <CardHeader>
            <CardTitle as="h2">Link</CardTitle>
          </CardHeader>
        </Card>
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
