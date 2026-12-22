import React from 'react';
import { IconChevronLeft, IconChevronRight } from '@ckwag/elements-icons';
import './Pagination.css';

/** `auto` follows the viewport (mobile below 768px), like Stepper. */
export type PaginationBreakpoint = 'auto' | 'desktop' | 'mobile';

export interface PaginationProps extends Omit<React.ComponentProps<'nav'>, 'children' | 'ref'> {
  /** Number of pages. Nothing is rendered for fewer than two. */
  pageCount: number;
  /** Current page, starting at 1 (controlled). */
  page?: number;
  /** Page shown first when uncontrolled. */
  defaultPage?: number;
  /**
   * Called with the page the user chose. With `getPageHref` the event lets you call
   * `preventDefault()` and navigate with your router instead.
   */
  onPageChange?: (page: number, event: React.MouseEvent<HTMLElement>) => void;
  /** URL of a page. When set, pages and arrows are links instead of buttons. */
  getPageHref?: (page: number) => string;
  /** `desktop` shows page numbers, `mobile` arrows and a page count. `auto` by default. */
  breakpoint?: PaginationBreakpoint;
  /** Page count of the mobile layout. */
  formatStatus?: (page: number, pageCount: number) => string;
  /** Accessible name of a page number. */
  formatPageLabel?: (page: number) => string;
  /** Accessible name of the previous arrow. */
  previousLabel?: string;
  /** Accessible name of the next arrow. */
  nextLabel?: string;
}

const germanStatus = (page: number, pageCount: number) => `Seite ${page} von ${pageCount}`;
const germanPageLabel = (page: number) => `Seite ${page}`;

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

/**
 * The places shown on desktop: always 7 for more than 7 pages (first, last, current page with
 * its neighbours, gaps), so the arrows never move. `null` stands for skipped pages.
 */
function getPlaces(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 7) return range(1, pageCount);
  if (page <= 4) return [...range(1, 5), null, pageCount];
  if (page >= pageCount - 3) return [1, null, ...range(pageCount - 4, pageCount)];
  return [1, null, page - 1, page, page + 1, null, pageCount];
}

/** Page navigation for a long list, for example invoices or documents. */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    pageCount,
    page,
    defaultPage = 1,
    onPageChange,
    getPageHref,
    breakpoint = 'auto',
    formatStatus = germanStatus,
    formatPageLabel = germanPageLabel,
    previousLabel = 'Vorherige Seite',
    nextLabel = 'Nächste Seite',
    className,
    'aria-label': ariaLabel = 'Seitennavigation',
    ...props
  },
  ref,
) {
  const [ownPage, setOwnPage] = React.useState(defaultPage);
  const total = Math.floor(pageCount);
  if (!(total > 1)) return null;

  const current = Math.min(Math.max(Math.floor(page ?? ownPage) || 1, 1), total);

  const select = (next: number, event: React.MouseEvent<HTMLElement>) => {
    // Modified clicks open a link in a new tab or window: this page stays where it is.
    if (getPageHref && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
    if (next === current) return;
    if (page === undefined) setOwnPage(next);
    onPageChange?.(next, event);
  };

  const control = (
    target: number,
    label: string,
    modifier: string,
    content: React.ReactNode,
    disabled = false,
  ) => {
    const shared = {
      className: `ckw-pagination__control ckw-pagination__${modifier}`,
      'aria-label': label,
      'aria-current': modifier === 'page' && target === current ? ('page' as const) : undefined,
    };
    // aria-disabled instead of `disabled`: the arrow keeps the focus on the first or last page.
    if (disabled) {
      return getPageHref ? (
        <a {...shared} role="link" aria-disabled="true">
          {content}
        </a>
      ) : (
        <button {...shared} type="button" aria-disabled="true">
          {content}
        </button>
      );
    }
    return getPageHref ? (
      <a {...shared} href={getPageHref(target)} onClick={(event) => select(target, event)}>
        {content}
      </a>
    ) : (
      <button {...shared} type="button" onClick={(event) => select(target, event)}>
        {content}
      </button>
    );
  };

  const classes = ['ckw-pagination', `ckw-pagination--breakpoint-${breakpoint}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <nav {...props} ref={ref} className={classes} aria-label={ariaLabel}>
      <ul className="ckw-pagination__list">
        <li>
          {control(
            current - 1,
            previousLabel,
            'arrow',
            <IconChevronLeft aria-hidden="true" />,
            current === 1,
          )}
        </li>
        {getPlaces(current, total).map((place, index) =>
          place === null ? (
            <li
              key={`gap-${index}`}
              className="ckw-pagination__item ckw-pagination__ellipsis"
              aria-hidden="true"
            >
              {/* Three periods: the Gotham web font draws the ellipsis character with two dots. */}
              ...
            </li>
          ) : (
            <li key={place} className="ckw-pagination__item">
              {control(place, formatPageLabel(place), 'page', place)}
            </li>
          ),
        )}
        <li className="ckw-pagination__status" aria-live="polite">
          {formatStatus(current, total)}
        </li>
        <li>
          {control(
            current + 1,
            nextLabel,
            'arrow',
            <IconChevronRight aria-hidden="true" />,
            current === total,
          )}
        </li>
      </ul>
    </nav>
  );
});
