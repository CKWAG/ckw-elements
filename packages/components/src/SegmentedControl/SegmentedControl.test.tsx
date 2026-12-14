import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { cdp, userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { SegmentedControl } from './SegmentedControl.js';

const segments = [
  { value: 'list', label: 'Liste' },
  { value: 'grid', label: 'Raster' },
  { value: 'map', label: 'Karte' },
];

/**
 * Holds an arrow key until focus reaches the expected segment, then releases it.
 * Radix moves focus on the next tick and selects only while the key is still
 * down (KNOWN_ISSUES.md), so wait for the focus instead of a fixed timer.
 */
const pressArrow = async (key: string, expectedName: string) => {
  await userEvent.keyboard(`{${key}>}`);
  await expect.element(screen.getByRole('radio', { name: expectedName })).toHaveFocus();
  await userEvent.keyboard(`{/${key}}`);
};

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

/** Indicator and segment rects for comparing position and width. */
const indicatorOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.ckw-segmented-control__indicator')!;

describe('SegmentedControl', () => {
  it('renders a radiogroup with one radio per segment', () => {
    render(<SegmentedControl segments={segments} value="list" aria-label="Ansicht" />);
    expect(screen.getByRole('radiogroup', { name: 'Ansicht' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Liste' })).toBeChecked();
  });

  it('calls onValueChange on click (controlled)', async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        segments={segments}
        value="list"
        onValueChange={onChange}
        aria-label="Ansicht"
      />,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Raster' }));
    expect(onChange).toHaveBeenCalledWith('grid');
    // controlled: stays on the given value until the parent updates it
    expect(screen.getByRole('radio', { name: 'Liste' })).toBeChecked();
  });

  it('manages its own state when uncontrolled', async () => {
    render(<SegmentedControl segments={segments} defaultValue="grid" aria-label="Ansicht" />);
    expect(screen.getByRole('radio', { name: 'Raster' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Karte' }));
    expect(screen.getByRole('radio', { name: 'Karte' })).toBeChecked();
  });

  it('defaults to the first segment when uncontrolled without defaultValue', () => {
    render(<SegmentedControl segments={segments} aria-label="Ansicht" />);
    expect(screen.getByRole('radio', { name: 'Liste' })).toBeChecked();
  });

  it('supports roving tabindex and arrow-key selection with wrap-around', async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        segments={segments}
        defaultValue="list"
        onValueChange={onChange}
        aria-label="Ansicht"
      />,
    );
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Liste' })).toHaveFocus();

    await pressArrow('ArrowRight', 'Raster');
    expect(onChange).toHaveBeenLastCalledWith('grid');

    // ArrowLeft twice wraps from the first segment to the last one.
    await pressArrow('ArrowLeft', 'Liste');
    await pressArrow('ArrowLeft', 'Karte');
    expect(onChange).toHaveBeenLastCalledWith('map');
  });

  it('reverses arrow keys when dir="rtl"', async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        segments={segments}
        defaultValue="list"
        onValueChange={onChange}
        dir="rtl"
        aria-label="Ansicht"
      />,
    );
    expect(screen.getByRole('radiogroup')).toHaveAttribute('dir', 'rtl');
    await userEvent.tab();
    // In RTL the next segment is on the left.
    await pressArrow('ArrowLeft', 'Raster');
    expect(onChange).toHaveBeenLastCalledWith('grid');
  });

  it('does not submit a surrounding form when a segment is clicked', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <SegmentedControl segments={segments} defaultValue="list" aria-label="Ansicht" />
      </form>,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Raster' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the active value with the form when `name` is set', () => {
    render(
      <form data-testid="form">
        <SegmentedControl segments={segments} defaultValue="map" name="view" aria-label="Ansicht" />
      </form>,
    );
    const data = new FormData(screen.getByTestId('form') as HTMLFormElement);
    expect(data.get('view')).toBe('map');
  });

  it('disables the whole control', async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        segments={segments}
        defaultValue="list"
        onValueChange={onChange}
        disabled
        aria-label="Ansicht"
      />,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Raster' }), { force: true });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables a single segment', async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        segments={[segments[0], { ...segments[1], disabled: true }, segments[2]]}
        defaultValue="list"
        onValueChange={onChange}
        aria-label="Ansicht"
      />,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Raster' }), { force: true });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('forwards ref, className and native props to the root', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <SegmentedControl
        ref={ref}
        segments={segments}
        className="custom"
        data-testid="root"
        aria-label="Ansicht"
      />,
    );
    expect(ref.current).toBe(screen.getByTestId('root'));
    expect(ref.current).toHaveClass('ckw-segmented-control', 'custom');
  });

  it('keeps an accessible name on icon-only segments in compact mode', () => {
    render(
      <SegmentedControl
        segments={segments.map((s) => ({ ...s, icon: <svg aria-hidden="true" /> }))}
        defaultValue="list"
        contentMode="icon-compact"
        aria-label="Ansicht"
      />,
    );
    expect(screen.getByRole('radio', { name: 'Karte' })).toBeInTheDocument();
  });

  it('still supports the deprecated activeValue and onChange props', async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        segments={segments}
        activeValue="grid"
        onChange={onChange}
        aria-label="Ansicht"
      />,
    );
    expect(screen.getByRole('radio', { name: 'Raster' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Karte' }));
    expect(onChange).toHaveBeenCalledWith('map');
  });

  it('moves the indicator under the active segment, also after the segments change', async () => {
    const view = (items: typeof segments, active: string) => (
      <div style={{ width: '360px' }}>
        <SegmentedControl segments={items} value={active} aria-label="Ansicht" />
      </div>
    );
    const { container, rerender } = render(view(segments, 'grid'));
    const indicatorRect = () =>
      container.querySelector('.ckw-segmented-control__indicator')!.getBoundingClientRect();
    const segmentRect = (name: string) =>
      screen.getByRole('radio', { name }).getBoundingClientRect();

    await expect
      .poll(() => Math.round(indicatorRect().left))
      .toBe(Math.round(segmentRect('Raster').left));
    expect(Math.round(indicatorRect().width)).toBe(Math.round(segmentRect('Raster').width));

    // Same number of segments, different values and labels: the indicator must follow.
    const changed = [
      { value: 'day', label: 'Tag' },
      { value: 'week', label: 'Woche' },
      { value: 'month', label: 'Monat' },
    ];
    rerender(view(changed, 'month'));
    await expect
      .poll(() => Math.round(indicatorRect().left))
      .toBe(Math.round(segmentRect('Monat').left));
  });

  it('follows the active segment when the parent changes `value`', async () => {
    const view = (active: string) => (
      <div style={{ width: '360px' }}>
        <SegmentedControl segments={segments} value={active} aria-label="Ansicht" />
      </div>
    );
    const { container, rerender } = render(view('list'));
    await nextFrame();
    rerender(view('map'));
    // A value change slides; resize-driven updates do not.
    expect(indicatorOf(container)).toHaveClass('ckw-segmented-control__indicator--animated');
    const target = screen.getByRole('radio', { name: 'Karte' }).getBoundingClientRect();
    await expect
      .poll(() => Math.round(indicatorOf(container).getBoundingClientRect().left))
      .toBe(Math.round(target.left));
  });

  it('positions the indicator correctly under a transformed ancestor', async () => {
    // A dialog with a scale-in animation: rendered scaled, later unscaled. A
    // transform change does not resize anything, so no ResizeObserver fires.
    const { container } = render(
      <div
        data-testid="wrapper"
        style={{ width: '360px', transform: 'scale(0.5)', transformOrigin: '0 0' }}
      >
        <SegmentedControl segments={segments} defaultValue="map" aria-label="Ansicht" />
      </div>,
    );
    await nextFrame();
    screen.getByTestId('wrapper').style.transform = 'none';
    await nextFrame();
    await nextFrame();
    const target = screen.getByRole('radio', { name: 'Karte' }).getBoundingClientRect();
    const rect = indicatorOf(container).getBoundingClientRect();
    expect(Math.round(rect.left)).toBe(Math.round(target.left));
    expect(Math.round(rect.width)).toBe(Math.round(target.width));
  });

  it('tracks resize-driven layout changes without a transition lag', async () => {
    const { container } = render(
      <div data-testid="wrapper" style={{ width: '360px' }}>
        <SegmentedControl
          segments={segments.map((s) => ({ ...s, icon: <svg aria-hidden="true" /> }))}
          defaultValue="map"
          contentMode="icon-compact"
          aria-label="Ansicht"
        />
      </div>,
    );
    // Let the mount measurement and any enter transition settle.
    await new Promise((resolve) => setTimeout(resolve, 400));
    screen.getByTestId('wrapper').style.width = '600px';
    await nextFrame();
    await nextFrame();
    await nextFrame();
    const target = screen.getByRole('radio', { name: 'Karte' }).getBoundingClientRect();
    const rect = indicatorOf(container).getBoundingClientRect();
    expect(Math.abs(rect.left - target.left)).toBeLessThan(1);
    expect(Math.abs(rect.width - target.width)).toBeLessThan(1);
  });

  it('fades a disabled group once, not once more per segment', () => {
    render(
      <SegmentedControl segments={segments} defaultValue="list" disabled aria-label="Ansicht" />,
    );
    expect(getComputedStyle(screen.getByRole('radiogroup')).opacity).toBe('0.4');
    expect(getComputedStyle(screen.getByRole('radio', { name: 'Raster' })).opacity).toBe('1');
  });

  it('still fades a single disabled segment in an enabled group', () => {
    render(
      <SegmentedControl
        segments={[segments[0], { ...segments[1], disabled: true }, segments[2]]}
        defaultValue="list"
        aria-label="Ansicht"
      />,
    );
    expect(getComputedStyle(screen.getByRole('radio', { name: 'Raster' })).opacity).toBe('0.4');
  });

  it('names a label-less segment with its aria-label', () => {
    render(
      <SegmentedControl
        segments={[
          { value: 'list', icon: <svg aria-hidden="true" />, 'aria-label': 'Liste' },
          { value: 'grid', icon: <svg aria-hidden="true" />, 'aria-label': 'Raster' },
        ]}
        defaultValue="list"
        contentMode="icon-label"
        aria-label="Ansicht"
      />,
    );
    expect(screen.getByRole('radio', { name: 'Liste' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Raster' })).toBeInTheDocument();
  });

  it('shows the selection before the indicator is measured (SSR, pre-hydration)', () => {
    const { container } = render(
      <SegmentedControl segments={segments} defaultValue="grid" aria-label="Ansicht" />,
    );
    // Server HTML has no indicator; it is only added by the layout effect.
    indicatorOf(container).remove();
    const checked = getComputedStyle(screen.getByRole('radio', { name: 'Raster' }));
    const unchecked = getComputedStyle(screen.getByRole('radio', { name: 'Liste' }));
    expect(checked.backgroundColor).not.toBe(unchecked.backgroundColor);
  });

  it('keeps a visible 40px track in forced colors', async () => {
    await cdp().send('Emulation.setEmulatedMedia', {
      features: [{ name: 'forced-colors', value: 'active' }],
    });
    try {
      render(<SegmentedControl aria-label="Ansicht" defaultValue="list" segments={segments} />);
      const track = screen.getByRole('radiogroup');
      expect(getComputedStyle(track).borderTopStyle).toBe('solid');
      expect(track.getBoundingClientRect().height).toBe(40);
    } finally {
      await cdp().send('Emulation.setEmulatedMedia', { features: [] });
    }
  });

  it.each(['label', 'icon-label', 'icon-compact'] as const)(
    'has no axe violations in %s mode',
    async (contentMode) => {
      const { container } = render(
        <SegmentedControl
          segments={segments.map((s) => ({ ...s, icon: <svg aria-hidden="true" /> }))}
          defaultValue="list"
          contentMode={contentMode}
          aria-label="Ansicht"
        />,
      );
      expect(await axe(container)).toHaveNoViolations();
    },
  );
});
