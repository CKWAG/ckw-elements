import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from 'vitest/browser';
import { axe } from '../test/axe.js';
import { Accordion, AccordionItem } from './Accordion.js';

const items = (
  <>
    <AccordionItem value="type" title="Haustyp" summary="Wohnung">
      Inhalt Haustyp
    </AccordionItem>
    <AccordionItem value="area" title="Wohnfläche" summary="120 m²">
      Inhalt Fläche
    </AccordionItem>
    <AccordionItem value="people" title="Personen" disabled>
      Inhalt Personen
    </AccordionItem>
  </>
);

const header = (name: RegExp) => screen.getByRole('button', { name });

describe('Accordion', () => {
  it('renders one heading with a button per item, closed by default', () => {
    render(<Accordion>{items}</Accordion>);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(header(/Haustyp Wohnung/)).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the open item when another one opens', async () => {
    render(<Accordion>{items}</Accordion>);
    await userEvent.click(header(/Haustyp/));
    expect(header(/Haustyp/)).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(header(/Wohnfläche/));
    expect(header(/Wohnfläche/)).toHaveAttribute('aria-expanded', 'true');
    expect(header(/Haustyp/)).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the open item on a second click', async () => {
    render(<Accordion defaultValue="type">{items}</Accordion>);
    await userEvent.click(header(/Haustyp/));
    expect(header(/Haustyp/)).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps several items open with type="multiple"', async () => {
    render(<Accordion type="multiple">{items}</Accordion>);
    await userEvent.click(header(/Haustyp/));
    await userEvent.click(header(/Wohnfläche/));
    expect(header(/Haustyp/)).toHaveAttribute('aria-expanded', 'true');
    expect(header(/Wohnfläche/)).toHaveAttribute('aria-expanded', 'true');
  });

  it('stays on the given value when controlled', async () => {
    const onChange = vi.fn();
    render(
      <Accordion value="type" onValueChange={onChange}>
        {items}
      </Accordion>,
    );
    await userEvent.click(header(/Wohnfläche/));
    expect(onChange).toHaveBeenCalledWith('area');
    expect(header(/Haustyp/)).toHaveAttribute('aria-expanded', 'true');
  });

  it('works with the keyboard', async () => {
    render(<Accordion>{items}</Accordion>);
    await userEvent.tab();
    expect(header(/Haustyp/)).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(header(/Haustyp/)).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(header(/Wohnfläche/)).toHaveFocus();
  });

  it('does not open a disabled item', () => {
    render(<Accordion>{items}</Accordion>);
    expect(header(/Personen/)).toBeDisabled();
  });

  it('forwards refs and native props, and sets the heading level', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Accordion ref={ref} className="custom" data-testid="root">
        <AccordionItem value="a" title="Titel" headingLevel="h2">
          Inhalt
        </AccordionItem>
      </Accordion>,
    );
    expect(ref.current).toBe(screen.getByTestId('root'));
    expect(ref.current).toHaveClass('ckw-accordion', 'custom');
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Accordion defaultValue="type">{items}</Accordion>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
