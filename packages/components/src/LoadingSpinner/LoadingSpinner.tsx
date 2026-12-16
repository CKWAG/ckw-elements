import React from 'react';
import './LoadingSpinner.css';

export type LoadingSpinnerVariant = 'brand' | 'inline';

export interface LoadingSpinnerProps extends Omit<
  React.ComponentPropsWithoutRef<'svg'>,
  'children' | 'width' | 'height'
> {
  /**
   * `brand` is the official CKW spinner (orbiting dots) for content and pages.
   * `inline` is a single rotating line in the current text colour for components such as Button.
   */
  variant?: LoadingSpinnerVariant;
  /** Width and height of the spinner in pixels. Defaults to 20 (brand) or 24 (inline). */
  size?: number;
  /**
   * Accessible name, for example "Daten werden geladen". When set (or when `aria-label` is
   * passed), the spinner is a `role="status"` element with this name, so it can be found and
   * identified by assistive technology. A newly mounted status element is not reliably
   * announced, though: to announce loading, keep a live region (e.g. `role="status"`) mounted
   * and change its text. Without a name the spinner is decorative and hidden from assistive
   * technology; then mark the busy region with `aria-busy` or announce progress elsewhere.
   */
  label?: string;
  /** Additional CSS class name. */
  className?: string;
}

/**
 * Loading spinner in two variants.
 *
 * `brand` (default) shows orbiting dots in CKW brand green shades and must not be recoloured.
 * `inline` is a 120° line (1.67px stroke, round caps) in `currentColor` that rotates 360° in
 * 800 ms, linear, endless (2400 ms with `prefers-reduced-motion`). It matches the Inline
 * Spinner component in Figma. With `prefers-reduced-motion` both variants run three times slower.
 *
 * Decorative by default (`aria-hidden`); pass `label` (or `aria-label`) to expose it as a named
 * `role="status"`. The name identifies the spinner; it is not a reliable announcement.
 * The ref and native SVG props are forwarded to the `svg` element.
 */
export const LoadingSpinner = React.forwardRef<SVGSVGElement, LoadingSpinnerProps>(
  function LoadingSpinner(
    { variant = 'brand', size, label, 'aria-label': ariaLabel, ...props },
    ref,
  ) {
    const name = label ?? ariaLabel;
    const a11yProps = name
      ? ({ role: 'status', 'aria-label': name } as const)
      : ({ role: 'presentation', 'aria-hidden': true } as const);
    if (variant === 'inline') {
      return <InlineSpinner {...props} {...a11yProps} ref={ref} size={size ?? 24} />;
    }
    return <BrandSpinner {...props} {...a11yProps} ref={ref} size={size ?? 20} />;
  },
);

type SpinnerImplProps = Omit<React.ComponentPropsWithoutRef<'svg'>, 'width' | 'height'> & {
  size: number;
};

/** Single rotating line in the current text colour. Path exported from the Figma component. */
const InlineSpinner = React.forwardRef<SVGSVGElement, SpinnerImplProps>(function InlineSpinner(
  { size, className, style, ...props },
  ref,
) {
  const classes = ['ckw-loading-spinner--inline', className].filter(Boolean).join(' ');
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      {...props}
      ref={ref}
      className={classes}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ display: 'block', ...style }}
    >
      <path
        d="M12 2.00034C19.698 2.00034 24.5092 10.3337 20.6602 17.0003C20.43 17.3987 19.92 17.5351 19.5215 17.305C19.1231 17.0748 18.9867 16.5648 19.2168 16.1664C22.4241 10.6109 18.4149 3.66635 12 3.66635C11.5398 3.66635 11.167 3.29359 11.167 2.83334C11.167 2.3731 11.5398 2.00034 12 2.00034Z"
        fill="currentColor"
      />
    </svg>
  );
});

/** Colours of the five brand dots; their orbit timing lives in LoadingSpinner.css. */
const BRAND_DOT_FILLS = ['#f2f5cc', '#e4ec9a', '#d7e267', '#c9d935', '#bccf02'] as const;

/**
 * Official CKW spinner with orbiting dots, animated with CSS so that
 * `prefers-reduced-motion`, forced colours and SSR work without JavaScript.
 * Each instance gets a unique, SSR-stable filter ID from `useId`.
 */
const BrandSpinner = React.forwardRef<SVGSVGElement, SpinnerImplProps>(function BrandSpinner(
  { size, className, style, ...props },
  ref,
) {
  // useId returns ":r1:" (React 18) or "_r_1_" (React 19); keep only characters safe in url(#…).
  const filterId = `ckw-spinner-filter-${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      {...props}
      ref={ref}
      className={['ckw-loading-spinner--brand', className].filter(Boolean).join(' ')}
      width={size}
      height={size}
      viewBox="15 15 70 70"
      preserveAspectRatio="xMidYMid"
      style={{ display: 'block', shapeRendering: 'auto', ...style }}
    >
      <defs>
        <filter
          id={filterId}
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" />
          <feComponentTransfer result="cutoff">
            <feFuncA type="table" tableValues="0 0 0 0 0 0 1 1 1 1 1" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>
        {BRAND_DOT_FILLS.map((fill, index) => (
          <g key={fill} transform="translate(50 50)">
            <g className={`ckw-loading-spinner__orbit ckw-loading-spinner__orbit--${index + 1}`}>
              <circle className="ckw-loading-spinner__dot" cx="20" cy="0" r="5" fill={fill} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
});
