import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Pagination } from './Pagination';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.pagination),
    docs: { source: { type: 'dynamic' } },
  },
  args: {
    pageCount: 53,
  },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

const listStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '24px',
  // Room for the focus ring: Chromatic crops snapshots to the story's own box.
  padding: 'var(--spacing-2xs)',
};

/** First, middle and last page, and a short list without gaps. */
export const Positions: Story = {
  render: () => (
    <div style={listStyle}>
      <Pagination aria-label="Anfang" breakpoint="desktop" pageCount={53} page={1} />
      <Pagination aria-label="Mitte" breakpoint="desktop" pageCount={53} page={26} />
      <Pagination aria-label="Ende" breakpoint="desktop" pageCount={53} page={53} />
      <Pagination aria-label="Kurz" breakpoint="desktop" pageCount={3} page={2} />
    </div>
  ),
};

/** Mobile layout, used below 768px. */
export const Mobile: Story = {
  render: () => (
    <div style={{ maxWidth: '360px' }}>
      <Pagination breakpoint="mobile" pageCount={53} defaultPage={26} />
    </div>
  ),
};

/** Real links, so pages can be opened in a new tab and shared. */
export const Links: Story = {
  render: () => (
    <div style={listStyle}>
      <Pagination breakpoint="desktop" pageCount={12} getPageHref={(page) => `#seite-${page}`} />
    </div>
  ),
};
