'use client';

import React from 'react';
import * as RadixRadioGroup from '@radix-ui/react-radio-group';
import './SegmentedControl.css';

export type SegmentedControlContentMode = 'label' | 'icon-label' | 'icon-compact';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

export interface Segment {
  /** Unique value identifying this segment. */
  value: string;
  /** Visible label text. */
  label?: string;
  /** Optional icon (24×24 SVG recommended). */
  icon?: React.ReactNode;
  /** Disables this segment only. */
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'onChange' | 'defaultValue' | 'dir' | 'children'
> {
  /** Array of segments to render. Minimum 2. */
  segments: Segment[];
  /** The `value` of the active segment (controlled). Omit it to let the component manage its own state. */
  value?: string;
  /** The `value` of the initially active segment when uncontrolled. Defaults to the first segment. */
  defaultValue?: string;
  /** Called with the new value when the user selects a different segment. */
  onValueChange?: (value: string) => void;
  /**
   * @deprecated Use `value`. Still supported; removed in the next major version.
   */
  activeValue?: string;
  /**
   * @deprecated Use `onValueChange`. Still supported; removed in the next major version.
   */
  onChange?: (value: string) => void;
  /**
   * Content display mode:
   * - `label` — label only (default)
   * - `icon-label` — icon + label on all segments
   * - `icon-compact` — active shows icon + label, inactive show icon only;
   *   uses CSS grid `0fr → 1fr` for smooth label animation.
   */
  contentMode?: SegmentedControlContentMode;
  /** Disables the whole control. */
  disabled?: boolean;
  /** Marks the control as required inside a form. */
  required?: boolean;
  /** Form field name. When set, the active value is submitted with the form. */
  name?: string;
  /** Accessible name for the radio group. */
  'aria-label'?: string;
  /** Id of an element that labels the radio group. */
  'aria-labelledby'?: string;
  /** Additional CSS class names on the outer container. */
  className?: string;
}

/**
 * Segmented Control allows users to switch between related options,
 * views, or states within the same context.
 *
 * Built on the Radix Radio Group, so roving focus, arrow-key selection,
 * Home/End, RTL support and form participation follow the WAI-ARIA radio
 * group pattern. A sliding indicator animates between segments; its position
 * is measured with a ResizeObserver, so it also tracks the compact-mode label
 * animation and layout changes without a polling loop.
 * Supports controlled (`value` + `onValueChange`) and uncontrolled
 * (`defaultValue`) usage, with the same names as `RadioGroup` and `Select`.
 *
 * Use it to pick a value or a filter. To switch between panels of content,
 * the WAI-ARIA tabs pattern (tablist/tab/tabpanel) is the better fit. Fills the width of its container with equal-width
 * segments; constrain the width on the container or via `className`.
 * All styling uses semantic design tokens.
 */
export const SegmentedControl = React.forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    {
      segments,
      value,
      defaultValue,
      onValueChange,
      activeValue,
      onChange,
      contentMode = 'label',
      disabled,
      required,
      name,
      className,
      ...rest
    },
    forwardedRef,
  ) {
    const containerRef = React.useRef<HTMLDivElement | null>(null);
    const segmentRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());

    const controlledValue = value ?? activeValue;
    const isControlled = controlledValue !== undefined;
    const [internalValue, setInternalValue] = React.useState(
      defaultValue ?? segments[0]?.value ?? '',
    );
    const currentValue = isControlled ? controlledValue : internalValue;

    // Stable key: effects re-run when segments are added, removed, reordered or
    // relabelled, not on every new array reference.
    const segmentsKey = segments.map((s) => `${s.value}:${s.label ?? ''}`).join('|');

    const [indicator, setIndicator] = React.useState<{
      left: number;
      width: number;
    } | null>(null);
    const [hasAnimated, setHasAnimated] = React.useState(false);

    const isCompact = contentMode === 'icon-compact';

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const updateIndicator = React.useCallback(() => {
      const container = containerRef.current;
      const activeEl = segmentRefs.current.get(currentValue);
      if (!container || !activeEl) {
        setIndicator(null);
        return;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      const borderLeft = parseFloat(getComputedStyle(container).borderLeftWidth) || 0;
      const next = { left: aRect.left - cRect.left - borderLeft, width: aRect.width };
      setIndicator((prev) =>
        prev && prev.left === next.left && prev.width === next.width ? prev : next,
      );
    }, [currentValue]);

    // Measure before paint when the selection, the segments or the mode change.
    useIsomorphicLayoutEffect(() => {
      updateIndicator();
    }, [updateIndicator, segmentsKey, contentMode]);

    // Enable the slide transition only after the first measurement, so the
    // indicator does not animate in from the left on mount.
    React.useEffect(() => {
      if (!indicator || hasAnimated) return;
      const frame = requestAnimationFrame(() => setHasAnimated(true));
      return () => cancelAnimationFrame(frame);
    }, [indicator, hasAnimated]);

    // Keep the indicator in sync when the container or any segment resizes
    // (compact label animation, container width, font loading, zoom).
    React.useEffect(() => {
      const container = containerRef.current;
      if (!container || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(updateIndicator);
      observer.observe(container);
      segmentRefs.current.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }, [updateIndicator, segmentsKey, contentMode]);

    const handleValueChange = (next: string) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
      onChange?.(next);
    };

    const classes = [
      'ckw-segmented-control',
      isCompact ? 'ckw-segmented-control--compact' : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <RadixRadioGroup.Root
        {...rest}
        ref={setRefs}
        className={classes}
        value={currentValue}
        onValueChange={handleValueChange}
        disabled={disabled}
        required={required}
        name={name}
        orientation="horizontal"
      >
        {/* Sliding indicator */}
        {indicator && (
          <div
            aria-hidden="true"
            className={[
              'ckw-segmented-control__indicator',
              hasAnimated ? 'ckw-segmented-control__indicator--animated' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: `${indicator.width}px`,
            }}
          />
        )}

        {segments.map((segment) => {
          const isActive = segment.value === currentValue;
          const showIcon = contentMode === 'icon-label' || isCompact;
          const showLabel = contentMode === 'label' || contentMode === 'icon-label' || isCompact;

          const segmentClasses = [
            'ckw-segmented-control__segment',
            isActive ? 'ckw-segmented-control__segment--active' : '',
            isCompact ? 'ckw-segmented-control__segment--compact' : '',
          ]
            .filter(Boolean)
            .join(' ');

          const labelClasses = [
            'ckw-segmented-control__label',
            isCompact ? 'ckw-segmented-control__label--compact' : '',
            isCompact && !isActive ? 'ckw-segmented-control__label--faded' : '',
          ]
            .filter(Boolean)
            .join(' ');

          const icon =
            showIcon && segment.icon ? (
              <span className="ckw-segmented-control__icon" aria-hidden="true">
                {segment.icon}
              </span>
            ) : null;
          const label =
            showLabel && segment.label ? (
              <span className={labelClasses}>{segment.label}</span>
            ) : null;

          return (
            <RadixRadioGroup.Item
              key={segment.value}
              ref={(el) => {
                if (el) segmentRefs.current.set(segment.value, el);
                else segmentRefs.current.delete(segment.value);
              }}
              className={segmentClasses}
              value={segment.value}
              disabled={segment.disabled}
              // An icon-only segment has no text, so the label is the accessible name.
              aria-label={segment.label}
            >
              {isCompact ? (
                /* Compact: inner wrapper so icon + label stay grouped for centering */
                <span className="ckw-segmented-control__compact-inner">
                  {icon}
                  {label}
                </span>
              ) : (
                <>
                  {icon}
                  {label}
                </>
              )}
            </RadixRadioGroup.Item>
          );
        })}
      </RadixRadioGroup.Root>
    );
  },
);
