import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { SegmentedControl } from './SegmentedControl.js';

const segments = [
  { value: 'list', label: 'Liste' },
  { value: 'grid', label: 'Raster' },
  { value: 'map', label: 'Karte' },
];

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

    // Hold each key like a person does (keydown … keyup). Radix moves focus on the
    // next tick and selects only while the arrow key is still down (KNOWN_ISSUES.md).
    const press = async (key: string) => {
      await userEvent.keyboard(`{${key}>}`);
      await new Promise((resolve) => setTimeout(resolve, 50));
      await userEvent.keyboard(`{/${key}}`);
    };

    await press('ArrowRight');
    await expect.element(screen.getByRole('radio', { name: 'Raster' })).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('grid');

    // ArrowLeft twice wraps from the first segment to the last one.
    await press('ArrowLeft');
    await press('ArrowLeft');
    await expect.element(screen.getByRole('radio', { name: 'Karte' })).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('map');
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
