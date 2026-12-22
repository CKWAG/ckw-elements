import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Pagination } from './Pagination.js';

const places = (container: HTMLElement) =>
  [...container.querySelectorAll('.ckw-pagination__item')].map((item) => item.textContent);
const previous = () => screen.getByRole('button', { name: 'Vorherige Seite' });
const next = () => screen.getByRole('button', { name: 'Nächste Seite' });

describe('Pagination', () => {
  it('renders a named navigation with the current page marked', () => {
    render(<Pagination pageCount={5} page={2} breakpoint="desktop" />);
    expect(screen.getByRole('navigation', { name: 'Seitennavigation' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Seite 2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Seite 1' })).not.toHaveAttribute('aria-current');
  });

  it.each([
    [1, 53, ['1', '2', '3', '4', '5', '...', '53']],
    [4, 53, ['1', '2', '3', '4', '5', '...', '53']],
    [5, 53, ['1', '...', '4', '5', '6', '...', '53']],
    [49, 53, ['1', '...', '48', '49', '50', '...', '53']],
    [50, 53, ['1', '...', '49', '50', '51', '52', '53']],
    [53, 53, ['1', '...', '49', '50', '51', '52', '53']],
    [1, 7, ['1', '2', '3', '4', '5', '6', '7']],
    [99, 3, ['1', '2', '3']],
  ])('shows the places for page %i of %i', (page, pageCount, expected) => {
    const { container } = render(<Pagination page={page} pageCount={pageCount} />);
    expect(places(container)).toEqual(expected);
  });

  it('renders nothing for a single page', () => {
    const { container } = render(<Pagination pageCount={1} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('works uncontrolled with mouse and keyboard', async () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={3} breakpoint="desktop" onPageChange={onPageChange} />);
    await userEvent.click(next());
    expect(onPageChange).toHaveBeenLastCalledWith(2, expect.anything());
    expect(screen.getByRole('button', { name: 'Seite 2' })).toHaveAttribute('aria-current', 'page');
    await userEvent.keyboard('{Enter}');
    expect(onPageChange).toHaveBeenLastCalledWith(3, expect.anything());
  });

  it('keeps the focus on a disabled arrow and does nothing there', async () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={2} breakpoint="desktop" onPageChange={onPageChange} />);
    expect(previous()).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(next());
    expect(next()).toHaveAttribute('aria-disabled', 'true');
    expect(next()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onPageChange).toHaveBeenCalledTimes(1);
  });

  it('stays on the given page when controlled', async () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={3} page={1} onPageChange={onPageChange} />);
    await userEvent.click(next());
    expect(onPageChange).toHaveBeenCalledWith(2, expect.anything());
    expect(previous()).toHaveAttribute('aria-disabled', 'true');
  });

  it('renders links with getPageHref', async () => {
    const onPageChange = vi.fn((_page: number, event: React.MouseEvent) => event.preventDefault());
    render(
      <Pagination
        pageCount={3}
        breakpoint="desktop"
        getPageHref={(page) => `/rechnungen?seite=${page}`}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByRole('link', { name: 'Seite 2' })).toHaveAttribute(
      'href',
      '/rechnungen?seite=2',
    );
    expect(screen.getByRole('link', { name: 'Vorherige Seite' })).not.toHaveAttribute('href');
    await userEvent.click(screen.getByRole('link', { name: 'Seite 3' }));
    expect(screen.getByRole('link', { name: 'Seite 3' })).toHaveAttribute('aria-current', 'page');
  });

  it('shows only arrows and the page count on mobile', () => {
    render(<Pagination pageCount={53} page={26} breakpoint="mobile" />);
    expect(screen.getByText('Seite 26 von 53')).toBeVisible();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('forwards ref, className and native props', () => {
    const ref = React.createRef<HTMLElement>();
    render(<Pagination ref={ref} pageCount={3} className="extra" data-testid="pages" />);
    expect(ref.current).toBe(screen.getByTestId('pages'));
    expect(ref.current).toHaveClass('ckw-pagination', 'extra');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Pagination aria-label="Desktop" pageCount={53} page={1} breakpoint="desktop" />
        <Pagination aria-label="Mobile" pageCount={53} page={26} breakpoint="mobile" />
        <Pagination aria-label="Links" pageCount={3} getPageHref={(page) => `#${page}`} />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
