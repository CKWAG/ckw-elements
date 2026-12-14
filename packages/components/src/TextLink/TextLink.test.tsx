import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { TextLink } from './TextLink.js';

describe('TextLink', () => {
  it('renders a real link with href and name', () => {
    render(<TextLink href="/rechnungen">Rechnungen</TextLink>);
    const link = screen.getByRole('link', { name: 'Rechnungen' });
    expect(link).toHaveAttribute('href', '/rechnungen');
    expect(link.tagName).toBe('A');
  });

  it('applies variant and size classes', () => {
    const { rerender } = render(
      <TextLink href="#" size="small">
        A
      </TextLink>,
    );
    expect(screen.getByRole('link')).toHaveClass(
      'ckw-text-link--standalone',
      'ckw-text-link--small',
    );
    rerender(
      <TextLink href="#" variant="inline" size="small">
        A
      </TextLink>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('ckw-text-link--inline');
    expect(link).not.toHaveClass('ckw-text-link--small');
  });

  it('opens external links in a new tab safely and announces it', async () => {
    render(
      <TextLink href="https://example.com" external>
        Extern
      </TextLink>,
    );
    // Playwright's role locator computes the accessible name like the browser does
    // (Testing Library's implementation differs on whitespace in visually hidden text).
    await expect
      .element(page.getByRole('link', { name: 'Extern (öffnet in neuem Tab)', exact: true }))
      .toBeInTheDocument();
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('supports a custom external label', async () => {
    render(
      <TextLink href="https://example.com" external externalLabel="(opens in new tab)">
        External
      </TextLink>,
    );
    await expect
      .element(page.getByRole('link', { name: 'External (opens in new tab)', exact: true }))
      .toBeInTheDocument();
  });

  it('does not add target or rel for internal links', () => {
    render(<TextLink href="/x">Intern</TextLink>);
    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  it('keeps a custom target and adds rel for _blank', () => {
    render(
      <TextLink href="/x" target="_blank">
        Neu
      </TextLink>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('hides decorative icons from assistive technology', () => {
    render(
      <TextLink
        href="#"
        leadingIcon={<svg data-testid="lead" />}
        trailingIcon={<svg data-testid="trail" />}
      >
        Zurück
      </TextLink>,
    );
    expect(screen.getByRole('link', { name: 'Zurück' })).toBeInTheDocument();
    expect(screen.getByTestId('lead').closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.getByTestId('trail').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('is reachable by keyboard and fires click on Enter', async () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(
      <TextLink href="#" onClick={onClick}>
        Los
      </TextLink>,
    );
    await userEvent.tab();
    expect(screen.getByRole('link')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <TextLink href="#" ref={ref} className="extra" aria-label="Eigener Name" data-testid="l">
        Text
      </TextLink>,
    );
    const link = screen.getByTestId('l');
    expect(ref.current).toBe(link);
    expect(link).toHaveClass('ckw-text-link', 'extra');
    expect(link).toHaveAccessibleName('Eigener Name');
  });

  it('renders the child element with asChild and keeps its attributes', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <TextLink asChild ref={ref} className="extra">
        <a href="/router" className="child">
          Router
        </a>
      </TextLink>,
    );
    const link = screen.getByRole('link', { name: 'Router' });
    expect(link).toHaveAttribute('href', '/router');
    expect(link).toHaveClass('ckw-text-link', 'child', 'extra');
    expect(ref.current).toBe(link);
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('asChild keeps the child target, rel and ref when TextLink sets none', () => {
    const childRef = React.createRef<HTMLAnchorElement>();
    render(
      <TextLink asChild>
        <a href="https://example.com" target="_blank" rel="noopener" ref={childRef}>
          Kind
        </a>
      </TextLink>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
    expect(childRef.current).toBe(link);
  });

  it('asChild composes its own ref with the child ref', () => {
    const childRef = React.createRef<HTMLAnchorElement>();
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <TextLink asChild ref={ref} external>
        <a href="https://example.com" ref={childRef}>
          Kind
        </a>
      </TextLink>,
    );
    const link = screen.getByRole('link');
    expect(ref.current).toBe(link);
    expect(childRef.current).toBe(link);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('external with a target other than _blank shows no new-tab hint or icon', async () => {
    const { container } = render(
      <TextLink href="https://example.com" external target="_self">
        Extern
      </TextLink>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_self');
    await expect
      .element(page.getByRole('link', { name: 'Extern', exact: true }))
      .toBeInTheDocument();
    expect(container.querySelector('.ckw-text-link__sr-only')).toBeNull();
    expect(container.querySelector('.ckw-text-link__icon')).toBeNull();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <TextLink href="/a">Standalone</TextLink>
        <TextLink href="https://example.com" external variant="inline">
          Inline extern
        </TextLink>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
