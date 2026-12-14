import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from '../test/axe.js';
import { KeyValueItem, KeyValueList } from './KeyValueList.js';

describe('KeyValueList', () => {
  it('renders a description list with terms and definitions', () => {
    const { container } = render(
      <KeyValueList>
        <KeyValueItem label="Rechnungsnummer">12345</KeyValueItem>
        <KeyValueItem label="Datum">01.10.2026</KeyValueItem>
      </KeyValueList>,
    );
    expect(container.querySelector('dl')).not.toBeNull();
    expect(screen.getAllByRole('term').map((t) => t.textContent)).toEqual([
      'Rechnungsnummer',
      'Datum',
    ]);
    expect(screen.getAllByRole('definition').map((d) => d.textContent)).toEqual([
      '12345',
      '01.10.2026',
    ]);
  });

  it('renders any content as value', () => {
    render(
      <KeyValueList>
        <KeyValueItem label="Status">
          <strong>Bezahlt</strong>
        </KeyValueItem>
      </KeyValueList>,
    );
    expect(screen.getByRole('definition')).toContainElement(screen.getByText('Bezahlt'));
  });

  it('is inline by default and supports the stacked layout', () => {
    const { container, rerender } = render(<KeyValueList>{null}</KeyValueList>);
    expect(container.querySelector('dl')).toHaveClass('ckw-key-value-list--inline');
    rerender(<KeyValueList layout="stacked">{null}</KeyValueList>);
    expect(container.querySelector('dl')).toHaveClass('ckw-key-value-list--stacked');
  });

  it('marks the total row', () => {
    render(
      <KeyValueList>
        <KeyValueItem label="Total" total data-testid="row">
          CHF 10.00
        </KeyValueItem>
      </KeyValueList>,
    );
    expect(screen.getByTestId('row')).toHaveClass('ckw-key-value-item--total');
  });

  it('forwards refs, className and native props', () => {
    const listRef = React.createRef<HTMLDListElement>();
    const itemRef = React.createRef<HTMLDivElement>();
    render(
      <KeyValueList ref={listRef} className="l" aria-label="Details" data-testid="list">
        <KeyValueItem ref={itemRef} className="i" label="A" data-testid="item">
          B
        </KeyValueItem>
      </KeyValueList>,
    );
    expect(listRef.current).toBe(screen.getByTestId('list'));
    expect(listRef.current).toHaveClass('ckw-key-value-list', 'l');
    expect(listRef.current).toHaveAttribute('aria-label', 'Details');
    expect(itemRef.current).toBe(screen.getByTestId('item'));
    expect(itemRef.current).toHaveClass('ckw-key-value-item', 'i');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <KeyValueList>
        <KeyValueItem label="A">B</KeyValueItem>
        <KeyValueItem label="Total" total>
          C
        </KeyValueItem>
      </KeyValueList>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
